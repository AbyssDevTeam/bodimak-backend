import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class VerifyOtpDto {
  @ApiProperty({ example: 'kavindu.p@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '1234', description: '4-digit OTP code received by user' })
  @IsString()
  @IsNotEmpty()
  @Length(4, 4)
  otpCode: string;
}

