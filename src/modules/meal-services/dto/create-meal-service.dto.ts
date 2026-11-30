import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateMealServiceDto {
  @ApiProperty({ example: "Aunty Sunitha's Homemade Catering" })
  @IsString()
  businessName: string;

  @ApiProperty({ example: 'Homemade / Individual', description: 'Homemade / Individual or Restaurant / Business' })
  @IsString()
  providerType: string;

  @ApiProperty({ example: ['SLIIT Campus Area', 'Malabe Boys Boarding 01'], type: [String] })
  @IsArray()
  @IsString({ each: true })
  serviceableAreas: string[];

  @ApiProperty({ example: 'No. 45, Kandy Road, Malabe' })
  @IsString()
  address: string;

  @ApiProperty({ example: '+94719876543' })
  @IsString()
  phone: string;

  @ApiPropertyOptional({ example: '+94771234567' })
  @IsOptional()
  @IsString()
  whatsapp?: string;

  @ApiPropertyOptional({ example: 'Delivers warm breakfast, lunch & dinner directly to rooms.' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isBreakfastAvailable?: boolean = true;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isLunchAvailable?: boolean = true;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDinnerAvailable?: boolean = false;

  @ApiPropertyOptional({ default: 'Delivery to Room' })
  @IsOptional()
  @IsString()
  deliveryOption?: string = 'Delivery to Room';

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  chickenEnabled?: boolean = true;

  @ApiPropertyOptional({ default: 450 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  chickenPrice?: number = 450;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  eggEnabled?: boolean = true;

  @ApiPropertyOptional({ default: 350 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  eggPrice?: number = 350;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  vegEnabled?: boolean = true;

  @ApiPropertyOptional({ default: 300 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  vegPrice?: number = 300;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  fishEnabled?: boolean = false;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  fishPrice?: number = 0;

  @ApiPropertyOptional({ example: 'From LKR 350' })
  @IsOptional()
  @IsString()
  priceStartingText?: string;

  @ApiPropertyOptional({ example: 'Chicken, Fish, Veg Meals' })
  @IsOptional()
  @IsString()
  menuSummaryText?: string;

  @ApiPropertyOptional({ example: ['https://images.unsplash.com/...'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  flyerUrls?: string[];
}

