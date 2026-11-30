import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreatePropertyDto {
  @ApiProperty({ example: 'Sapna Bodima - Malabe', description: 'Listing title' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Single Room', description: 'Single Room, Shared Room, Annex, House, Studio Apartment, Hostel' })
  @IsString()
  propertyType: string;

  @ApiProperty({ example: 'Single Person', description: 'Single Person or Shared - Multiple' })
  @IsString()
  occupancyType: string;

  @ApiProperty({ example: 1, default: 1 })
  @IsNumber()
  @Min(0)
  bathroomsCount: number;

  @ApiProperty({ example: 1, default: 1 })
  @IsNumber()
  @Min(0)
  singleBedroomCount: number;

  @ApiProperty({ example: 0, default: 0 })
  @IsNumber()
  @Min(0)
  sharedRoomsCount: number;

  @ApiProperty({ example: 'Colombo', default: 'Colombo' })
  @IsString()
  district: string;

  @ApiProperty({ example: '245/3, New Kandy Road, Malabe' })
  @IsString()
  address: string;

  @ApiPropertyOptional({ example: 6.9147 })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ example: 79.9733 })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional({ example: 'Malabe SLIIT Campus Area' })
  @IsOptional()
  @IsString()
  areaName?: string;

  @ApiPropertyOptional({ example: '450m' })
  @IsOptional()
  @IsString()
  distanceToCampus?: string;

  @ApiPropertyOptional({ example: 'Distance to SLIIT: 450m' })
  @IsOptional()
  @IsString()
  distanceToLandmarkText?: string;

  @ApiPropertyOptional({ example: ['SLIIT - 5 min walk'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  landmarks?: string[];

  @ApiPropertyOptional({
    example: ['Boys Only', 'AC Available', 'Wi-Fi Included', 'Attached Bathroom'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ example: 12000, description: 'Monthly rent in LKR' })
  @IsNumber()
  @Min(0)
  monthlyRent: number;

  @ApiPropertyOptional({ example: 'LKR 12,000' })
  @IsOptional()
  @IsString()
  monthlyRentText?: string;

  @ApiPropertyOptional({ example: 'Deposit: 2 Months' })
  @IsOptional()
  @IsString()
  depositDurationText?: string;

  @ApiPropertyOptional({ example: 24000 })
  @IsOptional()
  @IsNumber()
  depositUpfront?: number;

  @ApiPropertyOptional({ example: 'LKR 24,000 upfront' })
  @IsOptional()
  @IsString()
  depositUpfrontText?: string;

  @ApiPropertyOptional({ example: 24000 })
  @IsOptional()
  @IsNumber()
  keyMoney?: number;

  @ApiPropertyOptional({ example: '+94771234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: '+94771234567' })
  @IsOptional()
  @IsString()
  whatsapp?: string;

  @ApiPropertyOptional({ example: ['Gate closes at 10 PM'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  rules?: string[];

  @ApiPropertyOptional({ example: 'Fully furnished room with study table, fan, and attached bath.' })
  @IsOptional()
  @IsString()
  aboutDescription?: string;

  @ApiPropertyOptional({ example: ['https://images.unsplash.com/...'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imageUrls?: string[];

  @ApiPropertyOptional({ example: 'meal_service_1' })
  @IsOptional()
  @IsString()
  mealServiceId?: string;
}

