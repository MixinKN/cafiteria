import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateIngredientDto {
  @ApiProperty({ example: 'Milk', required: false })
  @IsString()
  @IsOptional()
  name?: string;
}
