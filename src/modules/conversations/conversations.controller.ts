import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ConversationsService } from './conversations.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Messages & Conversations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get conversations for current user (filtered by category: all, boarding, foodService)' })
  @ApiResponse({ status: 200, description: 'List of conversations matching ConversationModel' })
  async getUserConversations(
    @CurrentUser('id') userId: string,
    @Query('filter') filter?: string,
  ) {
    return this.conversationsService.getUserConversations(userId, filter);
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get all messages in a conversation and mark as read' })
  async getConversationMessages(
    @Param('id') conversationId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.conversationsService.getConversationMessages(conversationId, userId);
  }

  @Post()
  @ApiOperation({ summary: 'Start a new conversation with a landlord or catering provider' })
  async createConversation(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateConversationDto,
  ) {
    return this.conversationsService.createConversation(userId, dto);
  }

  @Post('messages')
  @ApiOperation({ summary: 'Send a message in a conversation via REST API' })
  async sendMessage(
    @CurrentUser('id') userId: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.conversationsService.sendMessage(userId, dto);
  }
}

