import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { ParseKosDto } from './dto/parse-kos.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @UseGuards(JwtAuthGuard)
  @Post('parse-kos')
  async parseKos(@Body() dto: ParseKosDto) {
    const draft = await this.aiService.parseKosDescription(dto.text);
    return {
      message: 'Berhasil mengekstrak draf data kos.',
      data: draft,
    };
  }
}