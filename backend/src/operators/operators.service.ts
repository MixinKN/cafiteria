import { Injectable, BadRequestException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OperatorsService {
  constructor(private prisma: PrismaService) {}

  async getActiveOrders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const orders = await this.prisma.order.findMany({
      where: {
        businessDate: today,
        status: {
          in: [OrderStatus.PAID, OrderStatus.READY_FOR_PICKUP],
        },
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

  async searchOrders(staffNumber: number, businessDateStr?: string) {
    if (!staffNumber || staffNumber < 1) {
      throw new BadRequestException('Invalid staff number');
    }

    let businessDate = new Date();
    businessDate.setHours(0, 0, 0, 0);

    if (businessDateStr) {
      const parsedDate = new Date(businessDateStr);
      if (isNaN(parsedDate.getTime())) {
        throw new BadRequestException('Invalid business date format. Use YYYY-MM-DD');
      }
      businessDate = parsedDate;
      businessDate.setHours(0, 0, 0, 0);
    }

    const order = await this.prisma.order.findUnique({
      where: {
        businessDate_staffNumber: {
          businessDate,
          staffNumber: Number(staffNumber),
        },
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

    return order;
  }
}
