import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Role, OrderStatus } from '@prisma/client';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { VerifyQrDto } from './dto/verify-qr.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'Get orders' })
  @ApiQuery({ name: 'status', enum: OrderStatus, required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @CurrentUser('sub') userId: string,
    @CurrentUser('role') role: Role,
    @Query('status') status?: OrderStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    if (role === Role.ADMIN || role === Role.OPERATOR) {
      return this.ordersService.findAll({ status, page, limit });
    }
    return this.ordersService.findByUser(userId, { status, page, limit });
  }

  @Get('today')
  @Roles(Role.ADMIN, Role.OPERATOR)
  @ApiOperation({ summary: 'Get today orders' })
  async getTodayOrders() {
    return this.ordersService.getTodayOrders();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
    @CurrentUser('role') role: Role,
  ) {
    return this.ordersService.findOne(id, userId, role);
  }

  @Post()
  @Roles(Role.CUSTOMER)
  @ApiOperation({ summary: 'Create order' })
  async create(@Body() createOrderDto: CreateOrderDto, @CurrentUser('sub') userId: string) {
    return this.ordersService.create(createOrderDto, userId);
  }

  @Put(':id/pay')
  @Roles(Role.CUSTOMER)
  @ApiOperation({ summary: 'Pay for order' })
  async pay(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.ordersService.payOrder(id, userId);
  }

  @Put(':id/cancel')
  @Roles(Role.CUSTOMER)
  @ApiOperation({ summary: 'Cancel order' })
  async cancel(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.ordersService.cancelOrder(id, userId);
  }

  @Put(':id/status')
  @Roles(Role.ADMIN, Role.OPERATOR)
  @ApiOperation({ summary: 'Update order status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.ordersService.updateStatus(id, updateOrderStatusDto.status, userId);
  }

  @Post('verify-qr')
  @Roles(Role.OPERATOR)
  @ApiOperation({ summary: 'Verify QR code and issue order' })
  async verifyQr(@Body() verifyQrDto: VerifyQrDto, @CurrentUser('sub') userId: string) {
    return this.ordersService.verifyQrAndIssue(verifyQrDto.qrToken, userId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete order (Admin only)' })
  async remove(@Param('id') id: string) {
    await this.ordersService.remove(id);
    return { message: 'Order deleted successfully' };
  }
}
