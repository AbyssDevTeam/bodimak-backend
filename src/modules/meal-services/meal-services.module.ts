import { Module } from '@nestjs/common';
import { MealServicesService } from './meal-services.service';
import { MealServicesController } from './meal-services.controller';

@Module({
  controllers: [MealServicesController],
  providers: [MealServicesService],
  exports: [MealServicesService],
})
export class MealServicesModule {}

