import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { DishesService } from './dishes.service';
import { CreateDishDto } from './dto/create-dish.dto';
import { UpdateDishDto } from './dto/update-dish.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('dishes')
@Controller('dishes')
export class DishesController {
  constructor(private readonly dishesService: DishesService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all dishes' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('isActive') isActive?: boolean,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.dishesService.findAll({ isActive, page, limit });
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get dish by ID' })
  async findOne(@Param('id') id: string) {
    return this.dishesService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create dish (Admin only)' })
  async create(@Body() createDishDto: CreateDishDto, @CurrentUser('sub') userId: string) {
    return this.dishesService.create(createDishDto, userId);
  }

  @Put(':id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update dish (Admin only)' })
  async update(
    @Param('id') id: string,
    @Body() updateDishDto: UpdateDishDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.dishesService.update(id, updateDishDto, userId);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete dish (Admin only)' })
  async remove(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    await this.dishesService.remove(id, userId);
    return { message: 'Dish deleted successfully' };
  }
}
