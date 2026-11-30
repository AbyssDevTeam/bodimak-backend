import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { ConversationCategory } from '@prisma/client';

@Injectable()
export class ConversationsService {
  constructor(private prisma: PrismaService) {}

  private formatTimestamp(date: Date): string {
    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear();

    if (isYesterday) {
      return 'Yesterday';
    }

    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  async getUserConversations(userId: string, filter?: string) {
    const where: any = {
      participants: {
        some: { userId },
      },
    };

    if (filter === 'boarding' || filter === 'BOARDING') {
      where.category = ConversationCategory.BOARDING;
    } else if (filter === 'foodService' || filter === 'FOOD_SERVICE') {
      where.category = ConversationCategory.FOOD_SERVICE;
    }

    const conversations = await this.prisma.conversation.findMany({
      where,
      orderBy: { lastMessageAt: 'desc' },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
                role: true,
              },
            },
          },
        },
        property: {
          select: { id: true, title: true, imageUrls: true },
        },
        mealService: {
          select: { id: true, businessName: true, flyerUrls: true },
        },
      },
    });

    return conversations.map((conv) => {
      const myParticipant = conv.participants.find((p) => p.userId === userId);
      const otherParticipant = conv.participants.find((p) => p.userId !== userId);

      let displayName = 'Chat';
      if (conv.property) {
        displayName = `${conv.property.title} Owner`;
      } else if (conv.mealService) {
        displayName = conv.mealService.businessName;
      } else if (otherParticipant) {
        displayName = otherParticipant.user.name;
      }

      // Avatar variant for Flutter mock icon mapping (1: Landlord, 2: Meal, 3: Building)
      let avatarVariant = 1;
      if (conv.category === ConversationCategory.FOOD_SERVICE) {
        avatarVariant = 2;
      } else if (conv.property && conv.property.title.toLowerCase().includes('lotus')) {
        avatarVariant = 3;
      }

      const unreadCount = myParticipant?.unreadCount || 0;

      return {
        id: conv.id,
        name: displayName,
        lastMessage: conv.lastMessage || 'Start a conversation...',
        timestamp: conv.lastMessageAt ? this.formatTimestamp(conv.lastMessageAt) : 'Just now',
        category: conv.category === ConversationCategory.BOARDING ? 'boarding' : 'foodService',
        unreadCount,
        isRead: unreadCount === 0,
        avatarVariant,
        otherUser: otherParticipant?.user,
        propertyId: conv.propertyId,
        mealServiceId: conv.mealServiceId,
      };
    });
  }

  async getConversationMessages(conversationId: string, userId: string) {
    const conv = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        participants: true,
      },
    });

    if (!conv) {
      throw new NotFoundException('Conversation not found');
    }

    const isParticipant = conv.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this conversation');
    }

    // Reset unread count for current user
    await this.prisma.conversationParticipant.updateMany({
      where: { conversationId, userId },
      data: { unreadCount: 0, lastReadAt: new Date() },
    });

    const messages = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    });

    return messages.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      senderId: m.senderId,
      senderName: m.sender.name,
      senderAvatar: m.sender.avatarUrl,
      text: m.text,
      isMe: m.senderId === userId,
      createdAt: m.createdAt,
    }));
  }

  async createConversation(userId: string, dto: CreateConversationDto) {
    // Check if conversation already exists between these 2 users
    const existing = await this.prisma.conversation.findFirst({
      where: {
        category: dto.category,
        propertyId: dto.propertyId || null,
        mealServiceId: dto.mealServiceId || null,
        AND: [
          { participants: { some: { userId } } },
          { participants: { some: { userId: dto.recipientId } } },
        ],
      },
    });

    if (existing) {
      if (dto.initialMessage) {
        await this.sendMessage(userId, {
          conversationId: existing.id,
          text: dto.initialMessage,
        });
      }
      return existing;
    }

    const conversation = await this.prisma.conversation.create({
      data: {
        category: dto.category,
        propertyId: dto.propertyId,
        mealServiceId: dto.mealServiceId,
        lastMessage: dto.initialMessage || null,
        lastMessageAt: new Date(),
        participants: {
          create: [
            { userId, unreadCount: 0 },
            { userId: dto.recipientId, unreadCount: dto.initialMessage ? 1 : 0 },
          ],
        },
      },
    });

    if (dto.initialMessage) {
      await this.prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: userId,
          text: dto.initialMessage,
        },
      });
    }

    return conversation;
  }

  async sendMessage(userId: string, dto: SendMessageDto) {
    const conv = await this.prisma.conversation.findUnique({
      where: { id: dto.conversationId },
      include: { participants: true },
    });

    if (!conv) {
      throw new NotFoundException('Conversation not found');
    }

    const isParticipant = conv.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You cannot message in this conversation');
    }

    const [message] = await Promise.all([
      this.prisma.message.create({
        data: {
          conversationId: dto.conversationId,
          senderId: userId,
          text: dto.text,
        },
        include: {
          sender: {
            select: { id: true, name: true, avatarUrl: true },
          },
        },
      }),
      this.prisma.conversation.update({
        where: { id: dto.conversationId },
        data: {
          lastMessage: dto.text,
          lastMessageAt: new Date(),
        },
      }),
      // Increment unread count for other participants
      this.prisma.conversationParticipant.updateMany({
        where: {
          conversationId: dto.conversationId,
          userId: { not: userId },
        },
        data: {
          unreadCount: { increment: 1 },
        },
      }),
    ]);

    return {
      id: message.id,
      conversationId: message.conversationId,
      senderId: message.senderId,
      senderName: message.sender.name,
      senderAvatar: message.sender.avatarUrl,
      text: message.text,
      isMe: true,
      createdAt: message.createdAt,
    };
  }
}

