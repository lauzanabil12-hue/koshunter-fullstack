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

export function formatRupiah(nominal) {
  const angka = Number(nominal);
  if (!Number.isFinite(angka) || angka < 0) {
    return 'Rp 0';
  }
  return `Rp ${Math.round(angka).toLocaleString('id-ID')}`;
}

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