import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { QueryPropertyDto } from './dto/query-property.dto';
import { Role } from '@prisma/client';

@Injectable()
export class PropertiesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryPropertyDto, currentUserId?: string) {
    const { page = 1, limit = 10, search, district, location, tag, propertyType, maxPrice } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    const andConditions: any[] = [];

    if (search) {
      andConditions.push({
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { address: { contains: search, mode: 'insensitive' } },
          { areaName: { contains: search, mode: 'insensitive' } },
          { district: { contains: search, mode: 'insensitive' } },
        ],
      });
    }

    if (district) {
      where.district = { equals: district, mode: 'insensitive' };
    }

    if (propertyType) {
      where.propertyType = { equals: propertyType, mode: 'insensitive' };
    }

    if (maxPrice) {
      where.monthlyRent = { lte: maxPrice };
    }

    if (tag && tag !== 'All') {
      const tagAliases: Record<string, string[]> = {
        'AC Rooms': ['AC Rooms', 'AC', 'AC Available'],
        'Wi-Fi': ['Wi-Fi', 'Wi-Fi Available', 'Wi-Fi Included'],
      };
      if (tag === 'Within 500m') {
        andConditions.push({
          OR: [
            { distanceToCampus: { contains: 'm', mode: 'insensitive' } },
            { distanceToLandmarkText: { contains: '500m', mode: 'insensitive' } },
            { distanceToLandmarkText: { contains: '450m', mode: 'insensitive' } },
          ],
        });
      } else {
        where.tags = { hasSome: tagAliases[tag] ?? [tag] };
      }
    }

    if (location && location !== 'All' && location !== 'All Areas') {
      const cleanLocation = location.replace(/^Near\s+/i, '').trim();
      if (cleanLocation) {
        andConditions.push({
          OR: [
            { areaName: { contains: cleanLocation, mode: 'insensitive' } },
            { distanceToLandmarkText: { contains: cleanLocation, mode: 'insensitive' } },
            { address: { contains: cleanLocation, mode: 'insensitive' } },
            { district: { contains: cleanLocation, mode: 'insensitive' } },
            { title: { contains: cleanLocation, mode: 'insensitive' } },
          ],
        });
      }
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    const [total, properties] = await Promise.all([
      this.prisma.property.count({ where }),
      this.prisma.property.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isPopular: 'desc' }, { createdAt: 'desc' }],
        include: {
          landlord: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
              phone: true,
              whatsapp: true,
            },
          },
          favorites: currentUserId
            ? {
                where: { userId: currentUserId },
                select: { id: true },
              }
            : false,
        },
      }),
    ]);

    // Format list for frontend cards (BoardingPlaceModel compatibility)
    const items = properties.map((prop) => {
      const isFavorite = currentUserId && prop.favorites ? prop.favorites.length > 0 : false;
      return {
        id: prop.id,
        title: prop.title,
        locationText: prop.distanceToLandmarkText || `${prop.distanceToCampus || '500m'} to Campus`,
        rating: prop.rating,
        reviewsCount: prop.reviewsCount,
        tags: prop.tags,
        priceText: prop.monthlyRentText || `Rs. ${prop.monthlyRent.toLocaleString()} / month`,
        isPopular: prop.isPopular,
        isFavorite,
        imageAsset: prop.imageUrls[0] || null,
        imageUrls: prop.imageUrls,
        styleVariant: prop.styleVariant,
        district: prop.district,
        address: prop.address,
        propertyType: prop.propertyType,
        occupancyType: prop.occupancyType,
      };
    });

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

  async findOne(id: string, currentUserId?: string) {
    const prop = await this.prisma.property.findUnique({
      where: { id },
      include: {
        landlord: {
          select: {
            id: true,
            name: true,
            role: true,
            phone: true,
            whatsapp: true,
            avatarUrl: true,
          },
        },
        mealService: true,
        reviews: {
          include: {
            student: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        favorites: currentUserId
          ? {
              where: { userId: currentUserId },
              select: { id: true },
            }
          : false,
      },
    });

    if (!prop) {
      throw new NotFoundException(`Property listing with ID "${id}" not found`);
    }

    const isFavorite = currentUserId && prop.favorites ? prop.favorites.length > 0 : false;

    // Direct compatibility format with Flutter's BodimDetailModel
    return {
      id: prop.id,
      title: prop.title,
      locationSubtitle: prop.distanceToLandmarkText || `${prop.address} • ${prop.distanceToCampus || 'Near Campus'}`,
      distanceToCampus: prop.distanceToCampus || '450m',
      rating: prop.rating,
      reviewsCount: prop.reviewsCount,
      tags: prop.tags,
      monthlyRentText: prop.monthlyRentText || `LKR ${prop.monthlyRent.toLocaleString()}`,
      depositDurationText: prop.depositDurationText || 'Deposit: 2 Months',
      depositUpfrontText: prop.depositUpfrontText || `LKR ${(prop.monthlyRent * 2).toLocaleString()} upfront`,
      aboutDescription: prop.aboutDescription || 'Comfortable accommodation ideal for university students.',
      rules: prop.rules.length > 0 ? prop.rules : ['Quiet environment for studying', 'Gate closes at 10:00 PM'],
      imageUrls: prop.imageUrls,
      isFavorite,
      landlord: {
        name: prop.landlord.name,
        role: 'Landlord',
        responseTimeText: 'Usually replies within 10 mins',
        avatarUrl: prop.landlord.avatarUrl,
        phoneNumber: prop.phone || prop.landlord.phone || '+94771234567',
        whatsappNumber: prop.whatsapp || prop.landlord.whatsapp || '+94771234567',
      },
      mealService: prop.mealService
        ? {
            title: prop.mealService.businessName,
            description: prop.mealService.notes || 'Delicious homemade food delivered daily.',
            priceStartingText: prop.mealService.priceStartingText || 'From LKR 350',
            menuSummaryText: prop.mealService.menuSummaryText || 'Chicken, Fish, Veg Meals',
            contactPhone: prop.mealService.phone,
          }
        : null,
      mapLocation: {
        latitude: prop.latitude,
        longitude: prop.longitude,
        areaName: prop.areaName || 'Malabe SLIIT Area Map',
        distanceToLandmarkText: prop.distanceToLandmarkText || 'Distance to SLIIT: 450m',
        mapImageUrl: null,
      },
      reviews: prop.reviews.map((rev) => ({
        id: rev.id,
        studentName: rev.student.name,
        rating: rev.rating,
        reviewText: rev.reviewText,
        avatarUrl: rev.student.avatarUrl,
        realPhotoUrls: rev.realPhotoUrls,
      })),
    };
  }

  async create(userId: string, dto: CreatePropertyDto) {
    const monthlyRentText = dto.monthlyRentText || `LKR ${dto.monthlyRent.toLocaleString()}`;
    const depositUpfront = dto.depositUpfront || dto.monthlyRent * 2;
    const depositUpfrontText = dto.depositUpfrontText || `LKR ${depositUpfront.toLocaleString()} upfront`;

    return this.prisma.property.create({
      data: {
        ...dto,
        monthlyRentText,
        depositUpfront,
        depositUpfrontText,
        landlordId: userId,
      },
      include: {
        landlord: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }

  async update(id: string, userId: string, userRole: Role, dto: UpdatePropertyDto) {
    const existing = await this.prisma.property.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Property not found');
    }

    if (existing.landlordId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You do not have permission to edit this property');
    }

    return this.prisma.property.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string, userRole: Role) {
    const existing = await this.prisma.property.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Property not found');
    }

    if (existing.landlordId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You do not have permission to delete this property');
    }

    await this.prisma.property.delete({ where: { id } });
    return { success: true, message: 'Property listing deleted successfully' };
  }

  async toggleFavorite(propertyId: string, userId: string) {
    const existing = await this.prisma.favorite.findUnique({
      where: {
        userId_propertyId: { userId, propertyId },
      },
    });

    if (existing) {
      await this.prisma.favorite.delete({ where: { id: existing.id } });
      return { isFavorite: false, message: 'Removed from favorites' };
    } else {
      await this.prisma.favorite.create({
        data: { userId, propertyId },
      });
      return { isFavorite: true, message: 'Added to favorites' };
    }
  }

  async getMyListings(userId: string) {
    return this.prisma.property.findMany({
      where: { landlordId: userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMyFavorites(userId: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      include: {
        property: {
          include: {
            landlord: {
              select: { name: true, phone: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return favorites.map((fav) => fav.property);
  }
}

