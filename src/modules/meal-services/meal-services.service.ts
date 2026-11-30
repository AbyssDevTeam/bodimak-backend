import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMealServiceDto } from './dto/create-meal-service.dto';
import { UpdateMealServiceDto } from './dto/update-meal-service.dto';
import { QueryMealServiceDto } from './dto/query-meal-service.dto';
import { Role } from '@prisma/client';

@Injectable()
export class MealServicesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryMealServiceDto) {
    const { page = 1, limit = 10, search, area, deliveryOption } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { businessName: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (area) {
      where.serviceableAreas = { has: area };
    }

    if (deliveryOption) {
      where.deliveryOption = { equals: deliveryOption, mode: 'insensitive' };
    }

    const [total, items] = await Promise.all([
      this.prisma.mealService.count({ where }),
      this.prisma.mealService.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          provider: {
            select: {
              id: true,
              name: true,
              phone: true,
              avatarUrl: true,
            },
          },
        },
      }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const service = await this.prisma.mealService.findUnique({
      where: { id },
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            phone: true,
            whatsapp: true,
            avatarUrl: true,
          },
        },
        properties: {
          select: {
            id: true,
            title: true,
            address: true,
            imageUrls: true,
          },
        },
      },
    });

    if (!service) {
      throw new NotFoundException(`Meal service with ID "${id}" not found`);
    }

    return service;
  }

  async create(userId: string, dto: CreateMealServiceDto) {
    const minPrice = Math.min(
      ...[
        dto.vegEnabled ? dto.vegPrice || 300 : Infinity,
        dto.eggEnabled ? dto.eggPrice || 350 : Infinity,
        dto.chickenEnabled ? dto.chickenPrice || 450 : Infinity,
        dto.fishEnabled ? dto.fishPrice || 400 : Infinity,
      ].filter((p) => p !== Infinity),
    );

    const priceStartingText = dto.priceStartingText || (minPrice !== Infinity ? `From LKR ${minPrice}` : 'From LKR 300');

    return this.prisma.mealService.create({
      data: {
        ...dto,
        priceStartingText,
        providerId: userId,
      },
      include: {
        provider: {
          select: { id: true, name: true, phone: true },
        },
      },
    });
  }

  async update(id: string, userId: string, userRole: Role, dto: UpdateMealServiceDto) {
    const existing = await this.prisma.mealService.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Meal service not found');
    }

    if (existing.providerId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You do not have permission to modify this meal service');
    }

    return this.prisma.mealService.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string, userRole: Role) {
    const existing = await this.prisma.mealService.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Meal service not found');
    }

    if (existing.providerId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You do not have permission to delete this meal service');
    }

    await this.prisma.mealService.delete({ where: { id } });
    return { success: true, message: 'Meal service deleted successfully' };
  }

  async getMyServices(userId: string) {
    return this.prisma.mealService.findMany({
      where: { providerId: userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}

