import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IngredientsService } from './ingredients.service';
import { CreateIngredientDto } from './dto/create-ingredient.dto';
import { UpdateIngredientDto } from './dto/update-ingredient.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('ingredients')
@Controller('ingredients')
export class IngredientsController {
  constructor(private readonly ingredientsService: IngredientsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all ingredients' })
  async findAll() {
    return this.ingredientsService.findAll();
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get ingredient by ID' })
  async findOne(@Param('id') id: string) {
    return this.ingredientsService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create ingredient (Admin only)' })
  async create(
    @Body() createIngredientDto: CreateIngredientDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.ingredientsService.create(createIngredientDto, userId);
  }

  @Put(':id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update ingredient (Admin only)' })
  async update(
    @Param('id') id: string,
    @Body() updateIngredientDto: UpdateIngredientDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.ingredientsService.update(id, updateIngredientDto, userId);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete ingredient (Admin only)' })
  async remove(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    await this.ingredientsService.remove(id, userId);
    return { message: 'Ingredient deleted successfully' };
  }
}
