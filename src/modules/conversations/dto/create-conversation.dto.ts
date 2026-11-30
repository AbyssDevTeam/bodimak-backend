import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ConversationCategory } from '@prisma/client';

export class CreateConversationDto {
  @ApiProperty({ example: 'usr_landlord_perera', description: 'User ID of recipient (Landlord or Food Provider)' })
  @IsString()
  @IsNotEmpty()
  recipientId: string;

  @ApiProperty({ enum: ConversationCategory, default: ConversationCategory.BOARDING })
  @IsEnum(ConversationCategory)
  category: ConversationCategory;

  @ApiPropertyOptional({ example: 'place_1' })
  @IsOptional()
  @IsString()
  propertyId?: string;

  @ApiPropertyOptional({ example: 'meal_service_1' })
  @IsOptional()
  @IsString()
  mealServiceId?: string;

  @ApiPropertyOptional({ example: 'Hello, is this room available?' })
  @IsOptional()
  @IsString()
  initialMessage?: string;
}

