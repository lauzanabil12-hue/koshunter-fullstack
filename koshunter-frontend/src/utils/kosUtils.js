/**
 * 1. Validasi Input Form Kos
 * Kontrak:
 * - Seharusnya: Mengembalikan { valid: true, errors: [] } jika nama >= 3 huruf,
 *   lokasi >= 5 huruf, harga > 0, dan tipe valid.
 * - Tidak seharusnya: Meloloskan input kosong, spasi saja, harga <= 0, atau tipe kosong.
 */
export function validateKosInput({ nama, tipe, harga, lokasi }) {
  const errors = [];

  if (!nama || String(nama).trim().length < 3) {
    errors.push('Nama kos minimal 3 huruf');
  }

  const validTipe = ['Putra', 'Putri', 'Campur'];
  if (!tipe || !validTipe.includes(tipe)) {
    errors.push('Tipe kos harus Putra, Putri, atau Campur');
  }

  const numericHarga = Number(harga);
  if (!Number.isFinite(numericHarga) || numericHarga <= 0) {
    errors.push('Harga kos harus lebih dari 0');
  }

  if (!lokasi || String(lokasi).trim().length < 5) {
    errors.push('Lokasi minimal 5 huruf');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 2. Format Harga ke Mata Uang Rupiah
 * Kontrak:
 * - Seharusnya: Mengubah angka positif menjadi string berformat "Rp X.XXX" (pemisah ribuan titik).
 * - Tidak seharusnya: Menghasilkan NaN, undefined, atau error saat menerima null/string non-angka.
 */
export function formatRupiah(nominal) {
  const angka = Number(nominal);
  if (!Number.isFinite(angka) || angka < 0) {
    return 'Rp 0';
  }
  return `Rp ${Math.round(angka).toLocaleString('id-ID')}`;
}

/**
 * 3. Filter & Pencarian Daftar Kos
 * Kontrak:
 * - Seharusnya: Menyaring array kos berdasarkan kecocokan substring nama/lokasi (case-insensitive)
 *   dan filter tipe kos, tanpa mengubah array asli (immutability).
 * - Tidak seharusnya: Error jika array kosong/bukan array atau keyword berisi spasi berlebih.
 */
export function filterKosList(list, keyword = '', tipeFilter = 'Semua') {
  if (!Array.isArray(list)) return [];

  const cleanKeyword = String(keyword || '').trim().toLowerCase();

  return list.filter((item) => {
    const matchTipe =
      !tipeFilter || tipeFilter === 'Semua' || item.tipe === tipeFilter;

    const nama = String(item.nama || '').toLowerCase();
    const lokasi = String(item.lokasi || '').toLowerCase();
    const matchKeyword =
      cleanKeyword === '' ||
      nama.includes(cleanKeyword) ||
      lokasi.includes(cleanKeyword);

    return matchTipe && matchKeyword;
  });
}