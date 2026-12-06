# KosHunter — Frontend

Aplikasi pencarian dan manajemen kos berbasis React + Vite yang terhubung ke REST API NestJS & PostgreSQL.

- **Nama:** Muhammad Lauza Nabil Tilasyuri
- **NIM:** 103022400118

---

## 1. Unit Testing (Vitest)

Logika bisnis dipisah ke fungsi murni di `src/utils/kosUtils.js` dan diuji di `src/utils/kosUtils.test.js` (9 *test case* lulus):

- **`validateKosInput(data)`**: Validasi input form kos (nama min. 3 huruf, lokasi min. 5 huruf, harga > 0, dan tipe valid). Menolak input kosong atau spasi saja.
- **`formatRupiah(nominal)`**: Memformat angka menjadi `Rp X.XXX`. Mengembalikan `Rp 0` jika input negatif atau bukan angka.
- **`filterKosList(list, keyword, tipe)`**: Filter nama/lokasi kos (*case-insensitive*) dan tipe kos tanpa mengubah data asli.

![Hasil Vitest](docs/screenshots/01-vitest-unit-test.png)

---

## 2. Audit & Optimisasi Performa (Lighthouse)

**Optimisasi yang diterapkan:**
- **`useMemo` & `useCallback`**: Mencegah render ulang dan komputasi filter berulang saat state lain berubah.
- **Debouncing (300ms)**: Menunda proses filter pencarian saat mengetik agar aplikasi tidak berat.
- **Pagination (Load More)**: Membatasi render awal menjadi 3 item per halaman untuk meringankan beban DOM.
- **Production Build (`vite build`)**: Minifikasi file JS/CSS untuk produksi.

**Hasil Perbandingan (Mobile):**
- **Performance Score:** `54` ➔ `99` (+45 poin)
- **First Contentful Paint (FCP):** `11.9 s` ➔ `1.5 s`
- **Largest Contentful Paint (LCP):** `22.2 s` ➔ `1.9 s`

| Sebelum Optimisasi (54) | Sesudah Optimisasi (99) |
| :---: | :---: |
| ![Before](docs/screenshots/02-lighthouse-before.png) | ![After](docs/screenshots/03-lighthouse-after.png) |

---

## 3. Tampilan Aplikasi

| Desktop | Mobile |
| :---: | :---: |
| ![Desktop](docs/screenshots/04-ui-desktop.png) | ![Mobile](docs/screenshots/05-ui-mobile.png) |
