import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly configService: ConfigService) {
    this.initTransporter();
  }

  private initTransporter() {
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');
    const host = this.configService.get<string>('SMTP_HOST') || 'smtp.gmail.com';
    const port = Number(this.configService.get<number>('SMTP_PORT')) || 587;
    const secure = this.configService.get<string>('SMTP_SECURE') === 'true' || port === 465;

    if (user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
      this.logger.log(`📧 Mail transporter initialized with SMTP host: ${host}:${port} (${user})`);
    } else {
      this.logger.warn(
        `⚠️ SMTP_USER and SMTP_PASS are not configured in backend/.env. Real emails will be simulated in the console until SMTP credentials are provided.`,
      );
    }
  }

  async sendOtpEmail(to: string, name: string, otpCode: string): Promise<boolean> {
    const from =
      this.configService.get<string>('SMTP_FROM') ||
      this.configService.get<string>('SMTP_USER') ||
      '"BODIMAK Verification" <no-reply@bodimak.lk>';

    const subject = `Your BODIMAK Verification Code: ${otpCode}`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f6f8fa; margin: 0; padding: 24px; color: #1e293b; }
        .card { max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .logo { font-size: 24px; font-weight: 800; color: #1E5631; letter-spacing: -0.5px; margin-bottom: 20px; }
        .title { font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
        .text { font-size: 14px; color: #64748b; line-height: 1.5; margin-bottom: 24px; }
        .otp-container { text-align: center; margin: 28px 0; }
        .otp-box { display: inline-block; background-color: #F0FDF4; border: 2px dashed #1E5631; border-radius: 12px; padding: 14px 28px; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #1E5631; font-family: monospace; }
        .expiry { font-size: 12px; color: #94a3b8; text-align: center; margin-top: 8px; }
        .footer { font-size: 11px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 20px; margin-top: 28px; text-align: center; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="logo">BODIMAK</div>
        <div class="title">Verify Your Email Address</div>
        <div class="text">
          Hello <strong>${name || 'there'}</strong>,<br>
          Thank you for signing up with BODIMAK. Please enter the 4-digit verification code below to activate your account:
        </div>
        <div class="otp-container">
          <div class="otp-box">${otpCode}</div>
          <div class="expiry">This code will expire in 10 minutes.</div>
        </div>
        <div class="text">
          If you did not request this verification code, you can safely ignore this email.
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} BODIMAK. Student Boarding & Catering Platform.
        </div>
      </div>
    </body>
    </html>
    `;

    // Always print prominently in backend terminal for convenience
    console.log(`\n======================================================`);
    console.log(`📧 [BODIMAK EMAIL DISPATCH]`);
    console.log(`   To:       ${to}`);
    console.log(`   Subject:  ${subject}`);
    console.log(`   OTP CODE: [ ${otpCode} ]`);
    console.log(`   Valid:    10 minutes`);
    console.log(`======================================================\n`);

    if (!this.transporter) {
      // Re-check transporter in case env variables were updated
      this.initTransporter();
    }

    if (this.transporter) {
      try {
        const info = await this.transporter.sendMail({
          from,
          to,
          subject,
          html,
          text: `Your BODIMAK 4-digit verification code is: ${otpCode}. It expires in 10 minutes.`,
        });
        this.logger.log(`✅ Real OTP email successfully delivered to ${to} (Message ID: ${info.messageId})`);
        return true;
      } catch (error) {
        this.logger.error(`❌ Failed to send SMTP email to ${to}: ${error.message}`);
        return false;
      }
    }

    return false;
  }

  async sendPasswordResetOtp(to: string, otpCode: string): Promise<boolean> {
    return this.sendOtpEmail(to, 'User', otpCode);
  }
}
