import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyQrDto {
  @ApiProperty({ example: 'qr-token-uuid' })
  @IsString()
  @IsNotEmpty()
  qrToken: string;
}
