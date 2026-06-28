import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateIngredientDto {
  @ApiProperty({ example: 'Milk' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
