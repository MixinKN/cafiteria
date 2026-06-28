import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { StatisticsService } from './statistics.service';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('statistics')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  async getDashboardStats() {
    return this.statisticsService.getDashboardStats();
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Get revenue statistics' })
  @ApiQuery({ name: 'startDate', required: false, description: 'YYYY-MM-DD format' })
  @ApiQuery({ name: 'endDate', required: false, description: 'YYYY-MM-DD format' })
  async getRevenueStats(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.statisticsService.getRevenueStats(startDate, endDate);
  }

  @Get('popular-dishes')
  @ApiOperation({ summary: 'Get popular dishes' })
  @ApiQuery({ name: 'limit', required: false })
  async getPopularDishes(@Query('limit') limit?: number) {
    return this.statisticsService.getPopularDishes(limit);
  }

  @Get('orders-by-status')
  @ApiOperation({ summary: 'Get orders count by status' })
  async getOrdersByStatus() {
    return this.statisticsService.getOrdersByStatus();
  }
}
