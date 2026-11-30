import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { KosService } from './kos.service';
import { CreateKoDto } from './dto/create-ko.dto';
import { UpdateKoDto } from './dto/update-ko.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('kos')
export class KosController {
  constructor(private readonly kosService: KosService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createKoDto: CreateKoDto) {
    return this.kosService.create(createKoDto);
  }

  @Get()
  findAll() {
    return this.kosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kosService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateKoDto: UpdateKoDto) {
    return this.kosService.update(+id, updateKoDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.kosService.remove(+id);
  }
}