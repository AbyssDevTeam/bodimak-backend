import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ example: 'place_1', description: 'ID of the property being reviewed' })
  @IsString()
  propertyId: string;

  @ApiProperty({ example: 4.8, description: 'Rating from 1.0 to 5.0' })
  @IsNumber()
  @Min(1.0)
  @Max(5.0)
  rating: number;

  @ApiProperty({ example: 'Great place for SLIIT students! Clean and quiet.' })
  @IsString()
  reviewText: string;

  @ApiPropertyOptional({
    example: ['https://images.unsplash.com/...'],
    type: [String],
    description: 'Real student photo uploads of the room/washroom',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  realPhotoUrls?: string[];
}

