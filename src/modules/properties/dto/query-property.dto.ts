import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';

export class QueryPropertyDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search term for title, address, or landmarks' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 'Colombo', description: 'Filter by district' })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional({ example: 'Near SLIIT', description: 'Filter by location area' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ example: 'Boys', description: 'Filter tag: Boys, Girls, AC, etc.' })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ example: 'Single Room', description: 'Filter by property type' })
  @IsOptional()
  @IsString()
  propertyType?: string;

  @ApiPropertyOptional({ example: 15000, description: 'Maximum monthly rent' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxPrice?: number;
}

