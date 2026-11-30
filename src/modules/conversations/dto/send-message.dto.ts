import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({ example: 'conv_1', description: 'ID of the conversation' })
  @IsString()
  @IsNotEmpty()
  conversationId: string;

  @ApiProperty({ example: 'Yes, what time would you like to visit?' })
  @IsString()
  @IsNotEmpty()
  text: string;
}

