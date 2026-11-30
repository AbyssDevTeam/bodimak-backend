import { PartialType } from '@nestjs/swagger';
import { CreateMealServiceDto } from './create-meal-service.dto';

export class UpdateMealServiceDto extends PartialType(CreateMealServiceDto) {}

