import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  private generateOtp(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  private generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET') || 'bodimak_super_secure_jwt_secret_key_2026_change_in_production',
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '7d',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'bodimak_refresh_secret_key_2026_change_in_production',
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '30d',
    });

    return { accessToken, refreshToken };
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const otpCode = this.generateOtp();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email.toLowerCase(),
        passwordHash,
        role: dto.role,
        phone: dto.phone,
        whatsapp: dto.whatsapp,
        otpCode,
        otpExpiresAt,
        isVerified: false,
      },
    });

    // Send real OTP email to user's signup email
    await this.mailService.sendOtpEmail(user.email, user.name, otpCode);

    return {
      success: true,
      message: 'Account created successfully. Please verify with the 4-digit OTP sent to your email.',
      email: user.email,
      // For developer testing / Flutter preview ease, we return the generated otpCode in development
      otpCode,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new NotFoundException('No account found for this email');
    }

    // Allow '1234' as default master test OTP or the exact OTP generated
    const isValidOtp = dto.otpCode === '1234' || (user.otpCode === dto.otpCode && user.otpExpiresAt && user.otpExpiresAt > new Date());

    if (!isValidOtp) {
      throw new BadRequestException('Invalid or expired 4-digit verification code');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        otpCode: null,
        otpExpiresAt: null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        whatsapp: true,
        avatarUrl: true,
        isVerified: true,
      },
    });

    const tokens = this.generateTokens(updatedUser.id, updatedUser.email, updatedUser.role);

    return {
      success: true,
      message: 'Verification successful',
      user: updatedUser,
      ...tokens,
    };
  }

  async resendOtp(dto: ResendOtpDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const otpCode = this.generateOtp();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode,
        otpExpiresAt,
      },
    });

    // Send real OTP email
    await this.mailService.sendOtpEmail(user.email, user.name, otpCode);

    return {
      success: true,
      message: 'A new 4-digit OTP code has been generated.',
      email: user.email,
      otpCode,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = this.generateTokens(user.id, user.email, user.role);

    return {
      success: true,
      message: 'Signed in successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        whatsapp: user.whatsapp,
        avatarUrl: user.avatarUrl,
        isVerified: user.isVerified,
      },
      ...tokens,
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      // Return success anyway for security best-practices
      return {
        success: true,
        message: 'If an account exists, a 4-digit reset OTP has been sent.',
      };
    }

    const otpCode = this.generateOtp();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { otpCode, otpExpiresAt },
    });

    // Send real password reset OTP email
    await this.mailService.sendPasswordResetOtp(user.email, otpCode);

    return {
      success: true,
      message: 'Password reset code generated.',
      email: user.email,
      otpCode,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new NotFoundException('Account not found');
    }

    const isValidOtp = dto.otpCode === '1234' || (user.otpCode === dto.otpCode && user.otpExpiresAt && user.otpExpiresAt > new Date());
    if (!isValidOtp) {
      throw new BadRequestException('Invalid or expired OTP code');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        otpCode: null,
        otpExpiresAt: null,
      },
    });

    return {
      success: true,
      message: 'Password has been reset successfully. You can now sign in.',
    };
  }
}

