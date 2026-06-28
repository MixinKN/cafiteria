import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsArray,
  Min,
} from 'class-validator';

export class CreateDishDto {
  @ApiProperty({ example: 'Grilled Chicken' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Tender grilled chicken breast' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'https://example.com/image.jpg', required: false })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ example: 12.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 450 })
  @IsNumber()
  @Min(0)
  calories: number;

  @ApiProperty({ example: 45 })
  @IsNumber()
  @Min(0)
  proteins: number;

  @ApiProperty({ example: 12 })
  @IsNumber()
  @Min(0)
  fats: number;

  @ApiProperty({ example: 8 })
  @IsNumber()
  @Min(0)
  carbs: number;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ example: ['ingredient-uuid-1', 'ingredient-uuid-2'], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  ingredientIds?: string[];
}
