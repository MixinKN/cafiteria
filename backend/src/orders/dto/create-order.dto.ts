import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, ValidateNested, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

class OrderDishDto {
  @ApiProperty({ example: 'dish-uuid' })
  @IsString()
  @IsNotEmpty()
  dishId: string;

  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ type: [OrderDishDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderDishDto)
  dishes: OrderDishDto[];
}
