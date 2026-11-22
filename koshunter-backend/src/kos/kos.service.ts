import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateKoDto } from './dto/create-ko.dto';
import { UpdateKoDto } from './dto/update-ko.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class KosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createKoDto: CreateKoDto) {
    try {
      return await this.prisma.kos.create({
        data: {
          namaKos: createKoDto.namaKos,
          hargaPerBulan: createKoDto.hargaPerBulan,
          tipeKos: createKoDto.tipeKos,
          lokasi: createKoDto.lokasi,
          tersedia: createKoDto.tersedia ?? true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Kos dengan nama "${createKoDto.namaKos}" sudah terdaftar`,
        );
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.kos.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const kos = await this.prisma.kos.findUnique({
      where: { id },
    });
    if (!kos) {
      throw new NotFoundException(`Data kos dengan ID ${id} tidak ditemukan`);
    }
    return kos;
  }

  async update(id: number, updateKoDto: UpdateKoDto) {
    await this.findOne(id);

    try {
      return await this.prisma.kos.update({
        where: { id },
        data: updateKoDto,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Kos dengan nama "${updateKoDto.namaKos}" sudah digunakan`,
        );
      }
      throw error;
    }
  }

  async remove(id: number) {
    const deleted = await this.findOne(id);

    await this.prisma.kos.delete({
      where: { id },
    });

    return {
      message: `Data kos "${deleted.namaKos}" berhasil dihapus`,
      deleted,
    };
  }
}