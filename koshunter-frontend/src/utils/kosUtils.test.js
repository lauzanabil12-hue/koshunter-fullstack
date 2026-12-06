import { describe, it, expect } from 'vitest';
import {
  validateKosInput,
  formatRupiah,
  filterKosList,
} from './kosUtils';

describe('Unit Testing Fungsi Murni KosHunter', () => {
  
  describe('validateKosInput', () => {
    it('harus mengembalikan valid: true untuk data kos yang lengkap dan valid (Happy Path)', () => {
      
      const inputValid = {
        nama: 'Kos Melati Indah',
        tipe: 'Putri',
        harga: 850000,
        lokasi: 'Jl. Sukabirus No. 10',
      };

      
      const result = validateKosInput(inputValid);

      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('harus menolak jika nama terlalu pendek dan harga bernilai negatif/nol (Invalid Input)', () => {
      
      const inputTidakValid = {
        nama: 'AB',
        tipe: 'Putra',
        harga: -50000,
        lokasi: 'Bojongsoang',
      };

      
      const result = validateKosInput(inputTidakValid);

      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Nama kos minimal 3 huruf');
      expect(result.errors).toContain('Harga kos harus lebih dari 0');
    });

    it('harus menolak input yang hanya berisi spasi kosong pada nama dan lokasi (Edge Case)', () => {

      const inputSpasi = {
        nama: '     ',
        tipe: 'Campur',
        harga: 500000,
        lokasi: '    ',
      };

      
      const result = validateKosInput(inputSpasi);

      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(2);
    });
  });

  
  describe('formatRupiah', () => {
    it('harus memformat nominal angka normal dengan pemisah ribuan titik (Happy Path)', () => {
      
      const nominal = 1250000;

      
      const formatted = formatRupiah(nominal);

      
      expect(formatted).toBe('Rp 1.250.000');
    });

    it('harus mengembalikan "Rp 0" jika diberikan nilai 0 (Edge Case)', () => {
      
      const nominalNol = 0;

     
      const formatted = formatRupiah(nominalNol);

      
      expect(formatted).toBe('Rp 0');
    });

    it('harus mengembalikan "Rp 0" jika input bukan angka valid atau negatif (Invalid Input)', () => {
    
      const inputSalah = 'bukan-angka';
      const inputNegatif = -10000;

      
      const hasilSalah = formatRupiah(inputSalah);
      const hasilNegatif = formatRupiah(inputNegatif);

      
      expect(hasilSalah).toBe('Rp 0');
      expect(hasilNegatif).toBe('Rp 0');
    });
  });

  
  describe('filterKosList', () => {
    const sampleKos = [
      { id: 1, nama: 'Kos Putra Sukabirus', tipe: 'Putra', harga: 900000, lokasi: 'Dayeuhkolot' },
      { id: 2, nama: 'Kos Putri Melati', tipe: 'Putri', harga: 750000, lokasi: 'Sukapura' },
      { id: 3, nama: 'Wisma Campur Telkom', tipe: 'Campur', harga: 1100000, lokasi: 'Bojongsoang' },
    ];

    it('harus menyaring kos berdasarkan kata kunci lokasi dan tipe secara case-insensitive (Happy Path)', () => {
      
      const keyword = 'sukapura';
      const tipe = 'Putri';

      
      const hasil = filterKosList(sampleKos, keyword, tipe);

      
      expect(hasil).toHaveLength(1);
      expect(hasil[0].nama).toBe('Kos Putri Melati');
    });

    it('harus mengembalikan semua data jika keyword hanya spasi dan tipe "Semua" (Edge Case)', () => {
      
      const keywordSpasi = '   ';
      const tipeSemua = 'Semua';

      
      const hasil = filterKosList(sampleKos, keywordSpasi, tipeSemua);

      
      expect(hasil).toHaveLength(3);
    });

    it('harus mengembalikan array kosong jika input list bukan array atau tidak ada yang cocok (Invalid Input)', () => {
      
      const listInvalid = null;

      
      const hasilNull = filterKosList(listInvalid, 'Melati', 'Semua');
      const hasilTidakCocok = filterKosList(sampleKos, 'Jakarta Selatan', 'Semua');

      
      expect(hasilNull).toEqual([]);
      expect(hasilTidakCocok).toEqual([]);
    });
  });
});