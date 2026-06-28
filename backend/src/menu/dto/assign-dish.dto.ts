import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt, Min, IsOptional } from 'class-validator';

export class AssignDishDto {
  @ApiProperty({ example: 'dish-uuid' })
  @IsString()
  @IsNotEmpty()
  dishId: string;

  @ApiProperty({ example: 0, minimum: 0, required: false })
  @IsInt()
  @Min(0)
  @IsOptional()
  position?: number;
}
