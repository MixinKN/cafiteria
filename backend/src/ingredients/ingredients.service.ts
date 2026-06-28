import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateIngredientDto } from './dto/create-ingredient.dto';
import { UpdateIngredientDto } from './dto/update-ingredient.dto';

@Injectable()
export class IngredientsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll() {
    const ingredients = await this.prisma.ingredient.findMany({
      orderBy: { name: 'asc' },
    });
    return ingredients;
  }

  async findOne(id: string) {
    const ingredient = await this.prisma.ingredient.findUnique({
      where: { id },
      include: {
        dishIngredients: {
          include: {
            dish: true,
          },
        },
      },
    });

    if (!ingredient) {
      throw new NotFoundException('Ingredient not found');
    }

    return ingredient;
  }

  async create(createIngredientDto: CreateIngredientDto, actorId: string) {
    const existing = await this.prisma.ingredient.findUnique({
      where: { name: createIngredientDto.name },
    });

    if (existing) {
      throw new ConflictException('Ingredient with this name already exists');
    }

    const ingredient = await this.prisma.ingredient.create({
      data: {
        name: createIngredientDto.name,
      },
    });

    await this.auditService.log({
      actorId,
      action: 'CREATE_INGREDIENT',
      entity: 'Ingredient',
      entityId: ingredient.id,
    });

    return ingredient;
  }

  async update(id: string, updateIngredientDto: UpdateIngredientDto, actorId: string) {
    await this.findOne(id);

    if (updateIngredientDto.name) {
      const existing = await this.prisma.ingredient.findUnique({
        where: { name: updateIngredientDto.name },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Ingredient with this name already exists');
      }
    }

    const ingredient = await this.prisma.ingredient.update({
      where: { id },
      data: {
        name: updateIngredientDto.name,
      },
    });

    await this.auditService.log({
      actorId,
      action: 'UPDATE_INGREDIENT',
      entity: 'Ingredient',
      entityId: id,
    });

    return ingredient;
  }

  async remove(id: string, actorId: string) {
    await this.findOne(id);

    await this.prisma.ingredient.delete({
      where: { id },
    });

    await this.auditService.log({
      actorId,
      action: 'DELETE_INGREDIENT',
      entity: 'Ingredient',
      entityId: id,
    });
  }
}
