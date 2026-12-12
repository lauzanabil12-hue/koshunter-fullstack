import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ParseKosDto {
  @IsString({ message: 'Deskripsi teks harus berupa string.' })
  @IsNotEmpty({ message: 'Deskripsi kos tidak boleh kosong.' })
  @MinLength(10, { message: 'Deskripsi minimal 10 karakter agar dapat dianalisis.' })
  @MaxLength(1000, { message: 'Deskripsi maksimal 1000 karakter.' })
  text: string;
}