import { useState } from 'react';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export default function KosForm({ onTambahKos }) {
  const [namaKos, setNamaKos] = useState('');
  const [tipeKos, setTipeKos] = useState('Putri');
  const [hargaPerBulan, setHargaPerBulan] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [tersedia, setTersedia] = useState(true);

  const [rawDescription, setRawDescription] = useState('');
  const [isParsingAi, setIsParsingAi] = useState(false);
  const [aiFeedback, setAiFeedback] = useState({ type: '', message: '' });

  const handleParseWithAi = async () => {
    if (!rawDescription.trim() || rawDescription.trim().length < 10) {
      setAiFeedback({
        type: 'warning',
        message: 'Masukkan minimal 10 karakter deskripsi iklan kos terlebih dahulu.',
      });
      return;
    }

    const token = localStorage.getItem('accessToken');
    if (!token) {
      setAiFeedback({
        type: 'danger',
        message: '401 Unauthorized: Silakan login terlebih dahulu di panel Autentikasi Admin di atas.',
      });
      return;
    }

    setIsParsingAi(true);
    setAiFeedback({ type: '', message: '' });

    try {
      const response = await fetch(`${BASE_URL}/ai/parse-kos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: rawDescription }),
      });

      const result = await response.json();

      if (!response.ok) {
        const pesan = Array.isArray(result.message)
          ? result.message.join(', ')
          : result.message;
        throw new Error(pesan || 'Gagal memproses deskripsi dengan AI.');
      }

      const draft = result.data;

      if (draft.nama) setNamaKos(draft.nama);
      if (draft.tipe) setTipeKos(draft.tipe);
      if (draft.harga > 0) setHargaPerBulan(String(draft.harga));
      if (draft.lokasi) setLokasi(draft.lokasi);
      if (typeof draft.tersedia === 'boolean') setTersedia(draft.tersedia);

      setAiFeedback({
        type: 'success',
        message:
          'Draf berhasil diekstrak ke form di bawah! Silakan periksa kembali sebelum menekan tombol + Tambah.',
      });
    } catch (err) {
      setAiFeedback({
        type: 'danger',
        message:
          err.message || 'Layanan AI sedang gangguan. Silakan isi form secara manual.',
      });
    } finally {
      setIsParsingAi(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!namaKos.trim() || !hargaPerBulan || !lokasi.trim()) return;

    const sukses = await onTambahKos({
      nama: namaKos.trim(),
      tipe: tipeKos,
      harga: Number(hargaPerBulan),
      lokasi: lokasi.trim(),
      tersedia,
    });

    if (sukses) {
      setNamaKos('');
      setTipeKos('Putri');
      setHargaPerBulan('');
      setLokasi('');
      setTersedia(true);
      setRawDescription('');
      setAiFeedback({ type: '', message: '' });
    }
  };

  return (
    <div className="card border-0 shadow-sm p-3 mb-4">
      <h5 className="fw-bold text-secondary mb-3">Tambah Data Kos Baru</h5>

      <div className="border border-primary rounded p-3 mb-3 bg-light">
        <label htmlFor="aiRawDesc" className="form-label fw-semibold text-primary small mb-1">
          Smart Kos Description Parser (Bantuan AI)
        </label>
        <textarea
          id="aiRawDesc"
          className="form-control form-control-sm mb-2"
          rows="2"
          placeholder="Tempel teks iklan kos di sini... Contoh: Disewakan Kos Melati Indah khusus cewek di Jl. Sukabirus No. 45 Bandung, harga 850rb per bulan, kamar masih kosong"
          value={rawDescription}
          onChange={(e) => setRawDescription(e.target.value)}
          disabled={isParsingAi}
        />
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <small className="text-muted">
            AI hanya mengisi draf form. Data baru tersimpan ke database setelah Anda klik <strong>+ Tambah</strong>.
          </small>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={handleParseWithAi}
            disabled={isParsingAi}
          >
            {isParsingAi ? 'Menganalisis...' : 'Isi Otomatis dengan AI'}
          </button>
        </div>

        {aiFeedback.message && (
          <div
            className={`alert alert-${aiFeedback.type} py-2 px-3 mt-2 mb-0 small`}
            role="alert"
          >
            {aiFeedback.message}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="row g-2 align-items-center">
        <div className="col-md-3">
          <input
            type="text"
            className="form-control"
            placeholder="Nama Kos (min. 3 huruf)"
            value={namaKos}
            onChange={(e) => setNamaKos(e.target.value)}
            required
          />
        </div>
        <div className="col-md-2">
          <select
            className="form-select"
            value={tipeKos}
            onChange={(e) => setTipeKos(e.target.value)}
          >
            <option value="Putri">Khusus Putri</option>
            <option value="Putra">Khusus Putra</option>
            <option value="Campur">Campur</option>
          </select>
        </div>
        <div className="col-md-2">
          <input
            type="number"
            className="form-control"
            placeholder="Harga/Bulan"
            value={hargaPerBulan}
            onChange={(e) => setHargaPerBulan(e.target.value)}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            className="form-control"
            placeholder="Lokasi (min. 5 huruf)"
            value={lokasi}
            onChange={(e) => setLokasi(e.target.value)}
            required
          />
        </div>
        <div className="col-md-2 d-flex gap-2">
          <div className="form-check d-flex align-items-center me-1">
            <input
              className="form-check-input me-1"
              type="checkbox"
              id="checkTersedia"
              checked={tersedia}
              onChange={(e) => setTersedia(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="checkTersedia">
              Tersedia
            </label>
          </div>
          <button type="submit" className="btn btn-success w-100 fw-bold">
            + Tambah
          </button>
        </div>
      </form>
    </div>
  );
}