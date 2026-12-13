import { Body, Controller, Header, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { GenerateMountainDraftDto } from './dto/generate-mountain-draft.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('mountain-draft')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @UseGuards(JwtAuthGuard, ThrottlerGuard)
  @Throttle({ default: { limit: 4, ttl: 60_000 } })
  generate(@Body() dto: GenerateMountainDraftDto) {
    return this.ai.generateMountainDraft(dto.text);
  }
}
