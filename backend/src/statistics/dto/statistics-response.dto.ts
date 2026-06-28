import { ApiProperty } from '@nestjs/swagger';

export class DashboardStatsDto {
  @ApiProperty()
  totalRevenue: number;

  @ApiProperty()
  ordersToday: number;

  @ApiProperty()
  activeOrders: number;

  @ApiProperty()
  averageOrderValue: number;

  @ApiProperty()
  todayRevenue: number;

  @ApiProperty()
  popularDishes: any[];
}

export class RevenueStatsDto {
  @ApiProperty()
  totalRevenue: number;

  @ApiProperty()
  averageDailyRevenue: number;

  @ApiProperty()
  revenueByDate: Record<string, number>;

  @ApiProperty()
  orderCount: number;
}
