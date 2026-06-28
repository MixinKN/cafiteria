import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max } from 'class-validator';

export class CreateMenuDto {
  @ApiProperty({ example: 1, minimum: 1, maximum: 7, description: '1=Monday, 7=Sunday' })
  @IsInt()
  @Min(1)
  @Max(7)
  weekday: number;
}
