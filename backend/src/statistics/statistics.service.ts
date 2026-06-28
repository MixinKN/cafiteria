import { Injectable, BadRequestException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Total revenue (all time)
    const totalRevenueResult = await this.prisma.order.aggregate({
      where: {
        status: {
          in: [OrderStatus.PAID, OrderStatus.READY_FOR_PICKUP, OrderStatus.ISSUED],
        },
      },
      _sum: {
        totalPrice: true,
      },
    });

    const totalRevenue = Number(totalRevenueResult._sum.totalPrice || 0);

    // Today's orders count
    const ordersToday = await this.prisma.order.count({
      where: {
        businessDate: today,
      },
    });

    // Active orders (PAID or READY_FOR_PICKUP)
    const activeOrders = await this.prisma.order.count({
      where: {
        businessDate: today,
        status: {
          in: [OrderStatus.PAID, OrderStatus.READY_FOR_PICKUP],
        },
      },
    });

    // Popular dishes (top 5)
    const popularDishes = await this.getPopularDishes(5);

    // Average order value
    const avgOrderResult = await this.prisma.order.aggregate({
      where: {
        status: {
          in: [OrderStatus.PAID, OrderStatus.READY_FOR_PICKUP, OrderStatus.ISSUED],
        },
      },
      _avg: {
        totalPrice: true,
      },
    });

    const averageOrderValue = Number(avgOrderResult._avg.totalPrice || 0);

    // Today's revenue
    const todayRevenueResult = await this.prisma.order.aggregate({
      where: {
        businessDate: today,
        status: {
          in: [OrderStatus.PAID, OrderStatus.READY_FOR_PICKUP, OrderStatus.ISSUED],
        },
      },
      _sum: {
        totalPrice: true,
      },
    });

    const todayRevenue = Number(todayRevenueResult._sum.totalPrice || 0);

    return {
      totalRevenue,
      ordersToday,
      activeOrders,
      averageOrderValue,
      todayRevenue,
      popularDishes: popularDishes.slice(0, 5),
    };
  }

  async getRevenueStats(startDateStr?: string, endDateStr?: string) {
    let startDate: Date | undefined;
    let endDate: Date | undefined;

    if (startDateStr) {
      startDate = new Date(startDateStr);
      if (isNaN(startDate.getTime())) {
        throw new BadRequestException('Invalid start date format. Use YYYY-MM-DD');
      }
      startDate.setHours(0, 0, 0, 0);
    }

    if (endDateStr) {
      endDate = new Date(endDateStr);
      if (isNaN(endDate.getTime())) {
        throw new BadRequestException('Invalid end date format. Use YYYY-MM-DD');
      }
      endDate.setHours(23, 59, 59, 999);
    }

    const where: any = {
      status: {
        in: [OrderStatus.PAID, OrderStatus.READY_FOR_PICKUP, OrderStatus.ISSUED],
      },
    };

    if (startDate || endDate) {
      where.businessDate = {};
      if (startDate) where.businessDate.gte = startDate;
      if (endDate) where.businessDate.lte = endDate;
    }

    const orders = await this.prisma.order.findMany({
      where,
      select: {
        businessDate: true,
        totalPrice: true,
      },
      orderBy: {
        businessDate: 'asc',
      },
    });

    // Group by date
    const revenueByDate: Record<string, number> = {};
    orders.forEach((order) => {
      const dateKey = order.businessDate.toISOString().split('T')[0];
      revenueByDate[dateKey] = (revenueByDate[dateKey] || 0) + Number(order.totalPrice);
    });

    const totalRevenue = Object.values(revenueByDate).reduce((sum, val) => sum + val, 0);
    const averageDaily = totalRevenue / (Object.keys(revenueByDate).length || 1);

    return {
      totalRevenue,
      averageDailyRevenue: averageDaily,
      revenueByDate,
      orderCount: orders.length,
    };
  }

  async getPopularDishes(limit?: number) {
    const orderDishes = await this.prisma.orderDish.groupBy({
      by: ['dishId'],
      _count: {
        dishId: true,
      },
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: limit || 10,
    });

    const dishesWithDetails = await Promise.all(
      orderDishes.map(async (od) => {
        const dish = await this.prisma.dish.findUnique({
          where: { id: od.dishId },
        });
        return {
          dish,
          ordersCount: od._count.dishId,
          totalQuantity: od._sum.quantity,
        };
      }),
    );

    return dishesWithDetails;
  }

  async getOrdersByStatus() {
    const statusCounts = await this.prisma.order.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    });

    return statusCounts.map((sc) => ({
      status: sc.status,
      count: sc._count.status,
    }));
  }
}
