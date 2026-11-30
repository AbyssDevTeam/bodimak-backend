import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { PropertiesModule } from './modules/properties/properties.module';
import { MealServicesModule } from './modules/meal-services/meal-services.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { ConversationsModule } from './modules/conversations/conversations.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { MailModule } from './modules/mail/mail.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    MailModule,
    AuthModule,
    UsersModule,
    PropertiesModule,
    MealServicesModule,
    ReviewsModule,
    ConversationsModule,
    UploadsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}

