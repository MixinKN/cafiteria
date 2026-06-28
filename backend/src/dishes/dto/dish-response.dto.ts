import { ApiProperty } from '@nestjs/swagger';

export class DishResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  imageUrl?: string;

  @ApiProperty()
  price: number;

  @ApiProperty()
  calories: number;

  @ApiProperty()
  proteins: number;

  @ApiProperty()
  fats: number;

  @ApiProperty()
  carbs: number;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
