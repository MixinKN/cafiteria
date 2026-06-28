import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { AssignDishDto } from './dto/assign-dish.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('menu')
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all menus' })
  async findAll() {
    return this.menuService.findAll();
  }

  @Get('today')
  @Public()
  @ApiOperation({ summary: 'Get today\'s menu' })
  @ApiQuery({ name: 'excludeIngredients', required: false, description: 'Comma-separated ingredient IDs' })
  async getTodayMenu(@Query('excludeIngredients') excludeIngredients?: string) {
    const ingredientIds = excludeIngredients ? excludeIngredients.split(',') : undefined;
    return this.menuService.getTodayMenu(ingredientIds);
  }

  @Get('weekday/:weekday')
  @Public()
  @ApiOperation({ summary: 'Get menu by weekday (1-7)' })
  @ApiQuery({ name: 'excludeIngredients', required: false, description: 'Comma-separated ingredient IDs' })
  async getByWeekday(
    @Param('weekday') weekday: number,
    @Query('excludeIngredients') excludeIngredients?: string,
  ) {
    const ingredientIds = excludeIngredients ? excludeIngredients.split(',') : undefined;
    return this.menuService.getByWeekday(weekday, ingredientIds);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get menu by ID' })
  async findOne(@Param('id') id: string) {
    return this.menuService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create menu (Admin only)' })
  async create(@Body() createMenuDto: CreateMenuDto, @CurrentUser('sub') userId: string) {
    return this.menuService.create(createMenuDto, userId);
  }

  @Put(':id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update menu (Admin only)' })
  async update(
    @Param('id') id: string,
    @Body() updateMenuDto: UpdateMenuDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.menuService.update(id, updateMenuDto, userId);
  }

  @Post(':id/dishes')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Assign dish to menu (Admin only)' })
  async assignDish(
    @Param('id') id: string,
    @Body() assignDishDto: AssignDishDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.menuService.assignDish(id, assignDishDto, userId);
  }

  @Delete(':id/dishes/:dishId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Remove dish from menu (Admin only)' })
  async removeDish(
    @Param('id') id: string,
    @Param('dishId') dishId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.menuService.removeDish(id, dishId, userId);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete menu (Admin only)' })
  async remove(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    await this.menuService.remove(id, userId);
    return { message: 'Menu deleted successfully' };
  }
}
