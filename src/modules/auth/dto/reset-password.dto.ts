import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'kavindu.p@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '1234', description: '4-digit OTP code' })
  @IsString()
  @Length(4, 4)
  otpCode: string;

  @ApiProperty({ example: 'NewPassword123!', description: 'New password' })
  @IsString()
  @MinLength(6)
  newPassword: string;
}

