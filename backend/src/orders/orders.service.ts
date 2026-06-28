import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { OrderStatus, Role } from '@prisma/client';
import * as QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(params?: { status?: OrderStatus; page?: number; limit?: number }) {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const skip = (page - 1) * limit;

    const where = params?.status ? { status: params.status } : {};

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ businessDate: 'desc' }, { staffNumber: 'desc' }],
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
              role: true,
            },
          },
          orderDishes: {
            include: {
              dish: true,
            },
          },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findByUser(userId: string, params?: { status?: OrderStatus; page?: number; limit?: number }) {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(params?.status ? { status: params.status } : {}),
    };

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ businessDate: 'desc' }, { staffNumber: 'desc' }],
        include: {
          orderDishes: {
            include: {
              dish: true,
            },
          },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getTodayOrders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const orders = await this.prisma.order.findMany({
      where: {
        businessDate: today,
      },
      orderBy: { staffNumber: 'asc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        orderDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    return orders;
  }

  async findOne(id: string, userId: string, role: Role) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        orderDishes: {
          include: {
            dish: {
              include: {
                ingredients: {
                  include: {
                    ingredient: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Check authorization
    if (role === Role.CUSTOMER && order.userId !== userId) {
      throw new ForbiddenException('You can only view your own orders');
    }

    return order;
  }

  async create(createOrderDto: CreateOrderDto, userId: string) {
    // Get today's weekday (1-7, Sunday=7)
    const today = new Date();
    const weekday = today.getDay() === 0 ? 7 : today.getDay();

    // Get today's menu
    const todayMenu = await this.prisma.menu.findUnique({
      where: { weekday },
      include: {
        menuDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    if (!todayMenu || todayMenu.menuDishes.length === 0) {
      throw new BadRequestException('No menu available for today');
    }

    // Get IDs of dishes available today
    const availableDishIds = todayMenu.menuDishes.map((md) => md.dishId);

    // Validate all requested dishes are on today's menu
    const requestedDishIds = createOrderDto.dishes.map((d) => d.dishId);
    const invalidDishes = requestedDishIds.filter(
      (id) => !availableDishIds.includes(id),
    );

    if (invalidDishes.length > 0) {
      throw new BadRequestException(
        'Some dishes are not available on today\'s menu',
      );
    }

    // Validate dishes exist and are active
    const dishes = await this.prisma.dish.findMany({
      where: {
        id: { in: requestedDishIds },
        isActive: true,
      },
    });

    if (dishes.length !== requestedDishIds.length) {
      throw new BadRequestException('Some dishes are not available');
    }

    // Calculate total price
    let totalPrice = 0;
    const orderDishesData = createOrderDto.dishes.map((item) => {
      const dish = dishes.find((d) => d.id === item.dishId);
      const price = dish.price;
      totalPrice += Number(price) * item.quantity;
      return {
        dishId: item.dishId,
        quantity: item.quantity,
        price,
      };
    });

    // Get today's date
    const businessDate = new Date();
    businessDate.setHours(0, 0, 0, 0);

    // Generate staff number with transaction to avoid race conditions
    const order = await this.prisma.$transaction(async (tx) => {
      // Get the last order for today
      const lastOrder = await tx.order.findFirst({
        where: { businessDate },
        orderBy: { staffNumber: 'desc' },
      });

      const staffNumber = lastOrder ? lastOrder.staffNumber + 1 : 1;

      // Create order
      const newOrder = await tx.order.create({
        data: {
          userId,
          businessDate,
          staffNumber,
          totalPrice,
          status: OrderStatus.PENDING_PAYMENT,
          orderDishes: {
            create: orderDishesData,
          },
        },
        include: {
          orderDishes: {
            include: {
              dish: true,
            },
          },
        },
      });

      return newOrder;
    });

    await this.auditService.log({
      actorId: userId,
      action: 'CREATE_ORDER',
      entity: 'Order',
      entityId: order.id,
    });

    return order;
  }

  async payOrder(id: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('You can only pay for your own orders');
    }

    if (order.status !== OrderStatus.PENDING_PAYMENT) {
      throw new BadRequestException('Order cannot be paid in current status');
    }

    // Generate QR token
    const qrToken = uuidv4();

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        status: OrderStatus.PAID,
        qrToken,
      },
      include: {
        orderDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    await this.auditService.log({
      actorId: userId,
      action: 'PAY_ORDER',
      entity: 'Order',
      entityId: order.id,
    });

    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(qrToken);

    return {
      ...updatedOrder,
      qrCodeDataUrl,
    };
  }

  async cancelOrder(id: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own orders');
    }

    if (order.status !== OrderStatus.PENDING_PAYMENT) {
      throw new BadRequestException('Only pending orders can be cancelled');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        status: OrderStatus.CANCELLED,
      },
      include: {
        orderDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    await this.auditService.log({
      actorId: userId,
      action: 'CANCEL_ORDER',
      entity: 'Order',
      entityId: order.id,
    });

    return updatedOrder;
  }

  async updateStatus(id: string, status: OrderStatus, actorId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Validate status transitions
    this.validateStatusTransition(order.status, status);

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: { status },
      include: {
        orderDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    await this.auditService.log({
      actorId,
      action: 'UPDATE_ORDER_STATUS',
      entity: 'Order',
      entityId: order.id,
      metadata: { oldStatus: order.status, newStatus: status },
    });

    return updatedOrder;
  }

  async verifyQrAndIssue(qrToken: string, operatorId: string) {
    const order = await this.prisma.order.findUnique({
      where: { qrToken },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        orderDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Invalid QR code');
    }

    if (order.status !== OrderStatus.READY_FOR_PICKUP) {
      throw new BadRequestException(
        `Order cannot be issued. Current status: ${order.status}`,
      );
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.ISSUED,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        orderDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    await this.auditService.log({
      actorId: operatorId,
      action: 'ISSUE_ORDER',
      entity: 'Order',
      entityId: order.id,
    });

    return updatedOrder;
  }

  async remove(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.prisma.order.delete({
      where: { id },
    });
  }

  private validateStatusTransition(currentStatus: OrderStatus, newStatus: OrderStatus) {
    const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING_PAYMENT]: [OrderStatus.PAID, OrderStatus.CANCELLED],
      [OrderStatus.PAID]: [OrderStatus.READY_FOR_PICKUP],
      [OrderStatus.READY_FOR_PICKUP]: [OrderStatus.ISSUED],
      [OrderStatus.ISSUED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    if (!allowedTransitions[currentStatus].includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }
}
