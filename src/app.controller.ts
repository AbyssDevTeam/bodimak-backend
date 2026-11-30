import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from './prisma/prisma.service';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'API Root' })
  getRoot() {
    return {
      status: 'ok',
      service: 'BODIMAK Backend API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      docs: '/api/v1/docs',
      endpoints: {
        health: '/health',
        api: '/api/v1',
      },
    };
  }

  @Get(['health', 'api/v1/health'])
  @ApiOperation({ summary: 'Service & Database Health Check' })
  async getHealth() {
    let dbStatus = 'connected';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (error: any) {
      dbStatus = `disconnected (${error.message})`;
    }

    return {
      status: dbStatus === 'connected' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: `${process.uptime().toFixed(1)}s`,
      database: dbStatus,
      environment: process.env.NODE_ENV || 'development',
    };
  }
}
