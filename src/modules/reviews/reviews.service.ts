import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findByProperty(propertyId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { propertyId },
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
    });

    return reviews.map((rev) => ({
      id: rev.id,
      studentName: rev.student.name,
      rating: rev.rating,
      reviewText: rev.reviewText,
      avatarUrl: rev.student.avatarUrl,
      realPhotoUrls: rev.realPhotoUrls,
      createdAt: rev.createdAt,
    }));
  }

  async create(studentId: string, dto: CreateReviewDto) {
    const property = await this.prisma.property.findUnique({
      where: { id: dto.propertyId },
      include: { reviews: true },
    });

    if (!property) {
      throw new NotFoundException('Boarding place not found');
    }

    const review = await this.prisma.review.create({
      data: {
        propertyId: dto.propertyId,
        studentId,
        rating: dto.rating,
        reviewText: dto.reviewText,
        realPhotoUrls: dto.realPhotoUrls || [],
      },
      include: {
        student: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    });

    // Update aggregate rating on property
    const totalReviews = property.reviews.length + 1;
    const sumRatings = property.reviews.reduce((sum, r) => sum + r.rating, 0) + dto.rating;
    const newAverage = Math.round((sumRatings / totalReviews) * 10) / 10;

    await this.prisma.property.update({
      where: { id: dto.propertyId },
      data: {
        rating: newAverage,
        reviewsCount: totalReviews,
      },
    });

    return {
      id: review.id,
      studentName: review.student.name,
      rating: review.rating,
      reviewText: review.reviewText,
      avatarUrl: review.student.avatarUrl,
      realPhotoUrls: review.realPhotoUrls,
      createdAt: review.createdAt,
    };
  }
}

