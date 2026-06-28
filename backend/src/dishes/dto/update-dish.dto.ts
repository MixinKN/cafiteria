import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsArray,
  Min,
} from 'class-validator';

export class UpdateDishDto {
  @ApiProperty({ example: 'Grilled Chicken', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'Tender grilled chicken breast', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'https://example.com/image.jpg', required: false })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ example: 12.99, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiProperty({ example: 450, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  calories?: number;

  @ApiProperty({ example: 45, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  proteins?: number;

  @ApiProperty({ example: 12, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  fats?: number;

  @ApiProperty({ example: 8, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  carbs?: number;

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
