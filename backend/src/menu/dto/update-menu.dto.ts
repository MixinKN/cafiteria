import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max, IsOptional } from 'class-validator';

export class UpdateMenuDto {
  @ApiProperty({
    example: 1,
    minimum: 1,
    maximum: 7,
    description: '1=Monday, 7=Sunday',
    required: false,
  })
  @IsInt()
  @Min(1)
  @Max(7)
  @IsOptional()
  weekday?: number;
}
