import { Controller, Post, Body } from '@nestjs/common';
import { ChatService } from 'src/chat/chat.service';

@Controller('chat')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post()
  async chat(@Body('message') message: string): Promise<any> {
    if (/api\s*key|secret/i.test(message)) {
      return { reply: "I can't help with that." };
    }
    const reply = await this.chatService.handleChat(message);
    return reply;
  }
}
