import { ApiProperty } from '@nestjs/swagger';

export class MenuResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  weekday: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
