import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MealServicesService } from './meal-services.service';
import { CreateMealServiceDto } from './dto/create-meal-service.dto';
import { UpdateMealServiceDto } from './dto/update-meal-service.dto';
import { QueryMealServiceDto } from './dto/query-meal-service.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Meal & Catering Services')
@Controller('meal-services')
export class MealServicesController {
  constructor(private readonly mealServicesService: MealServicesService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of catering & homemade meal providers' })
  @ApiResponse({ status: 200, description: 'Meal services list' })
  async findAll(@Query() query: QueryMealServiceDto) {
    return this.mealServicesService.findAll(query);
  }

  @Get('my/listings')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get meal services published by current user' })
  async getMyServices(@CurrentUser('id') userId: string) {
    return this.mealServicesService.getMyServices(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific catering / meal service' })
  async findOne(@Param('id') id: string) {
    return this.mealServicesService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Publish a new meal catering service' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateMealServiceDto,
  ) {
    return this.mealServicesService.create(userId, dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update an existing meal service' })
  async update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
    @Body() dto: UpdateMealServiceDto,
  ) {
    return this.mealServicesService.update(id, userId, userRole, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a meal service listing' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
  ) {
    return this.mealServicesService.remove(id, userId, userRole);
  }
}

