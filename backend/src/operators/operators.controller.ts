import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { OperatorsService } from './operators.service';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('operators')
@ApiBearerAuth()
@Roles(Role.OPERATOR)
@Controller('operators')
export class OperatorsController {
  constructor(private readonly operatorsService: OperatorsService) {}

  @Get('active-orders')
  @ApiOperation({ summary: 'Get active orders for operators' })
  async getActiveOrders() {
    return this.operatorsService.getActiveOrders();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search orders by staff number' })
  @ApiQuery({ name: 'staffNumber', required: true })
  @ApiQuery({ name: 'businessDate', required: false, description: 'YYYY-MM-DD format' })
  async searchOrders(
    @Query('staffNumber') staffNumber: number,
    @Query('businessDate') businessDate?: string,
  ) {
    return this.operatorsService.searchOrders(staffNumber, businessDate);
  }
}
