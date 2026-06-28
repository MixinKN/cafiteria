import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { AssignDishDto } from './dto/assign-dish.dto';

@Injectable()
export class MenuService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll() {
    const menus = await this.prisma.menu.findMany({
      orderBy: { weekday: 'asc' },
      include: {
        menuDishes: {
          orderBy: { position: 'asc' },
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
    return menus;
  }

  async getTodayMenu(excludeIngredientIds?: string[]) {
    const today = new Date();
    const weekday = today.getDay() === 0 ? 7 : today.getDay(); // Sunday = 7

    return this.getByWeekday(weekday, excludeIngredientIds);
  }

  async getByWeekday(weekday: number, excludeIngredientIds?: string[]) {
    if (weekday < 1 || weekday > 7) {
      throw new BadRequestException('Weekday must be between 1 (Monday) and 7 (Sunday)');
    }

    const menu = await this.prisma.menu.findUnique({
      where: { weekday: Number(weekday) },
      include: {
        menuDishes: {
          orderBy: { position: 'asc' },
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

    if (!menu) {
      return {
        id: null,
        weekday: Number(weekday),
        dishes: [],
      };
    }

    // Filter dishes by allergens
    let dishes = menu.menuDishes.map((md) => md.dish);

    if (excludeIngredientIds && excludeIngredientIds.length > 0) {
      dishes = dishes.filter((dish) => {
        const dishIngredientIds = dish.ingredients.map((di) => di.ingredientId);
        return !excludeIngredientIds.some((excludeId) =>
          dishIngredientIds.includes(excludeId),
        );
      });
    }

    return {
      id: menu.id,
      weekday: menu.weekday,
      dishes,
    };
  }

  async findOne(id: string) {
    const menu = await this.prisma.menu.findUnique({
      where: { id },
      include: {
        menuDishes: {
          orderBy: { position: 'asc' },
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

    if (!menu) {
      throw new NotFoundException('Menu not found');
    }

    return menu;
  }

  async create(createMenuDto: CreateMenuDto, actorId: string) {
    if (createMenuDto.weekday < 1 || createMenuDto.weekday > 7) {
      throw new BadRequestException('Weekday must be between 1 (Monday) and 7 (Sunday)');
    }

    const existing = await this.prisma.menu.findUnique({
      where: { weekday: createMenuDto.weekday },
    });

    if (existing) {
      throw new ConflictException('Menu for this weekday already exists');
    }

    const menu = await this.prisma.menu.create({
      data: {
        weekday: createMenuDto.weekday,
      },
      include: {
        menuDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    await this.auditService.log({
      actorId,
      action: 'CREATE_MENU',
      entity: 'Menu',
      entityId: menu.id,
    });

    return menu;
  }

  async update(id: string, updateMenuDto: UpdateMenuDto, actorId: string) {
    await this.findOne(id);

    if (updateMenuDto.weekday) {
      if (updateMenuDto.weekday < 1 || updateMenuDto.weekday > 7) {
        throw new BadRequestException('Weekday must be between 1 (Monday) and 7 (Sunday)');
      }

      const existing = await this.prisma.menu.findUnique({
        where: { weekday: updateMenuDto.weekday },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Menu for this weekday already exists');
      }
    }

    const menu = await this.prisma.menu.update({
      where: { id },
      data: {
        weekday: updateMenuDto.weekday,
      },
      include: {
        menuDishes: {
          include: {
            dish: true,
          },
        },
      },
    });

    await this.auditService.log({
      actorId,
      action: 'UPDATE_MENU',
      entity: 'Menu',
      entityId: id,
    });

    return menu;
  }

  async assignDish(id: string, assignDishDto: AssignDishDto, actorId: string) {
    await this.findOne(id);

    // Verify dish exists
    const dish = await this.prisma.dish.findUnique({
      where: { id: assignDishDto.dishId },
    });

    if (!dish) {
      throw new NotFoundException('Dish not found');
    }

    // Check if dish is already assigned
    const existing = await this.prisma.menuDish.findUnique({
      where: {
        menuId_dishId: {
          menuId: id,
          dishId: assignDishDto.dishId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Dish is already assigned to this menu');
    }

    // Get next position
    const lastMenuDish = await this.prisma.menuDish.findFirst({
      where: { menuId: id },
      orderBy: { position: 'desc' },
    });

    const position = assignDishDto.position ?? (lastMenuDish ? lastMenuDish.position + 1 : 0);

    const menuDish = await this.prisma.menuDish.create({
      data: {
        menuId: id,
        dishId: assignDishDto.dishId,
        position,
      },
      include: {
        dish: true,
      },
    });

    await this.auditService.log({
      actorId,
      action: 'ASSIGN_DISH_TO_MENU',
      entity: 'MenuDish',
      entityId: menuDish.id,
      metadata: { menuId: id, dishId: assignDishDto.dishId },
    });

    return menuDish;
  }

  async removeDish(id: string, dishId: string, actorId: string) {
    await this.findOne(id);

    const menuDish = await this.prisma.menuDish.findUnique({
      where: {
        menuId_dishId: {
          menuId: id,
          dishId,
        },
      },
    });

    if (!menuDish) {
      throw new NotFoundException('Dish is not assigned to this menu');
    }

    await this.prisma.menuDish.delete({
      where: {
        menuId_dishId: {
          menuId: id,
          dishId,
        },
      },
    });

    await this.auditService.log({
      actorId,
      action: 'REMOVE_DISH_FROM_MENU',
      entity: 'MenuDish',
      entityId: menuDish.id,
      metadata: { menuId: id, dishId },
    });

    return { message: 'Dish removed from menu' };
  }

  async remove(id: string, actorId: string) {
    await this.findOne(id);

    await this.prisma.menu.delete({
      where: { id },
    });

    await this.auditService.log({
      actorId,
      action: 'DELETE_MENU',
      entity: 'Menu',
      entityId: id,
    });
  }
}
