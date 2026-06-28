import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateDishDto } from './dto/create-dish.dto';
import { UpdateDishDto } from './dto/update-dish.dto';

@Injectable()
export class DishesService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(params?: { isActive?: boolean; page?: number; limit?: number }) {
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const skip = (page - 1) * limit;

    const where = params?.isActive !== undefined ? { isActive: params.isActive } : {};

    const [dishes, total] = await Promise.all([
      this.prisma.dish.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          ingredients: {
            include: {
              ingredient: true,
            },
          },
        },
      }),
      this.prisma.dish.count({ where }),
    ]);

    return {
      data: dishes,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const dish = await this.prisma.dish.findUnique({
      where: { id },
      include: {
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
    });

    if (!dish) {
      throw new NotFoundException('Dish not found');
    }

    return dish;
  }

  async create(createDishDto: CreateDishDto, actorId: string) {
    const dish = await this.prisma.dish.create({
      data: {
        name: createDishDto.name,
        description: createDishDto.description,
        imageUrl: createDishDto.imageUrl,
        price: createDishDto.price,
        calories: createDishDto.calories,
        proteins: createDishDto.proteins,
        fats: createDishDto.fats,
        carbs: createDishDto.carbs,
        isActive: createDishDto.isActive ?? true,
        ingredients: {
          create: createDishDto.ingredientIds?.map((ingredientId) => ({
            ingredientId,
          })) || [],
        },
      },
      include: {
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
    });

    await this.auditService.log({
      actorId,
      action: 'CREATE_DISH',
      entity: 'Dish',
      entityId: dish.id,
    });

    return dish;
  }

  async update(id: string, updateDishDto: UpdateDishDto, actorId: string) {
    await this.findOne(id);

    // Update dish and ingredients
    const dish = await this.prisma.$transaction(async (tx) => {
      // Update dish basic info
      const updated = await tx.dish.update({
        where: { id },
        data: {
          name: updateDishDto.name,
          description: updateDishDto.description,
          imageUrl: updateDishDto.imageUrl,
          price: updateDishDto.price,
          calories: updateDishDto.calories,
          proteins: updateDishDto.proteins,
          fats: updateDishDto.fats,
          carbs: updateDishDto.carbs,
          isActive: updateDishDto.isActive,
        },
      });

      // Update ingredients if provided
      if (updateDishDto.ingredientIds) {
        // Delete existing ingredients
        await tx.dishIngredient.deleteMany({
          where: { dishId: id },
        });

        // Create new ingredients
        await tx.dishIngredient.createMany({
          data: updateDishDto.ingredientIds.map((ingredientId) => ({
            dishId: id,
            ingredientId,
          })),
        });
      }

      return tx.dish.findUnique({
        where: { id },
        include: {
          ingredients: {
            include: {
              ingredient: true,
            },
          },
        },
      });
    });

    await this.auditService.log({
      actorId,
      action: 'UPDATE_DISH',
      entity: 'Dish',
      entityId: id,
    });

    return dish;
  }

  async remove(id: string, actorId: string) {
    await this.findOne(id);

    await this.prisma.dish.delete({
      where: { id },
    });

    await this.auditService.log({
      actorId,
      action: 'DELETE_DISH',
      entity: 'Dish',
      entityId: id,
    });
  }
}
