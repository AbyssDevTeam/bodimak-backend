import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'kavindu.p@gmail.com' })
  @IsEmail()
  email: string;
}

