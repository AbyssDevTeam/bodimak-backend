import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';

export class QueryMealServiceDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search by business name or address' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 'SLIIT Campus Area', description: 'Filter by serviceable area' })
  @IsOptional()
  @IsString()
  area?: string;

  @ApiPropertyOptional({ example: 'Delivery to Room', description: 'Filter by delivery option' })
  @IsOptional()
  @IsString()
  deliveryOption?: string;
}

