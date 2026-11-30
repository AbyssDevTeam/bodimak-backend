import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Reviews & Ratings')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('property/:propertyId')
  @ApiOperation({ summary: 'Get all student reviews for a specific boarding place' })
  @ApiResponse({ status: 200, description: 'List of student reviews' })
  async findByProperty(@Param('propertyId') propertyId: string) {
    return this.reviewsService.findByProperty(propertyId);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Submit a new student review with rating and photos' })
  @ApiResponse({ status: 201, description: 'Review created and property rating updated' })
  async create(
    @CurrentUser('id') studentId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(studentId, dto);
  }
}

