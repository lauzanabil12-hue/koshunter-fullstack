import { useState, useEffect, useMemo, useCallback } from 'react';
import Navbar from './components/Navbar';
import SummaryCard from './components/SummaryCard';
import KosForm from './components/KosForm';
import KosList from './components/KosList';
import TestimonialList from './components/TestimonialList';
import { filterKosList, validateKosInput } from './utils/kosUtils';


const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const API_URL = `${BASE_URL}/kos`;
const AUTH_URL = `${BASE_URL}/auth`;
const ITEMS_PER_PAGE = 3;

export default function App() {
  const [dataKos, setDataKos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [tipeFilter, setTipeFilter] = useState('Semua');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const [token, setToken] = useState(localStorage.getItem('accessToken') || '');
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authForm, setAuthForm] = useState({
    nama: '',
    email: '',
    password: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setVisibleCount(ITEMS_PER_PAGE);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const filteredKos = useMemo(() => {
    return filterKosList(dataKos, debouncedSearch, tipeFilter);
  }, [dataKos, debouncedSearch, tipeFilter]);

  const paginatedKos = useMemo(() => {
    return filteredKos.slice(0, visibleCount);
  }, [filteredKos, visibleCount]);

  const getAuthHeaders = useCallback(
    (includeJson = false) => {
      const headers = {};
      if (includeJson) {
        headers['Content-Type'] = 'application/json';
      }
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      return headers;
    },
    [token]
  );

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const endpoint = isRegisterMode ? `${AUTH_URL}/register` : `${AUTH_URL}/login`;
    const payload = isRegisterMode
      ? authForm
      : { email: authForm.email, password: authForm.password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) {
        const pesan = Array.isArray(result.message)
          ? result.message.join(', ')
          : result.message;
        throw new Error(pesan || `Error ${res.status}: Autentikasi gagal`);
      }

      if (isRegisterMode) {
        setSuccessMsg('Registrasi berhasil! Silakan login dengan akun baru Anda.');
        setIsRegisterMode(false);
        setAuthForm({ nama: '', email: authForm.email, password: '' });
      } else {
        localStorage.setItem('accessToken', result.accessToken);
        localStorage.setItem('user', JSON.stringify(result.user));
        setToken(result.accessToken);
        setUser(result.user);
        setSuccessMsg(`Login berhasil! Selamat datang, ${result.user.nama}.`);
        setAuthForm({ nama: '', email: '', password: '' });
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleLogout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setSuccessMsg('Anda telah logout. Endpoint privat (Tambah/Edit/Hapus) kini terkunci (401).');
  }, []);

  const fetchKos = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Gagal mengambil data kos dari server');
      const data = await res.json();
      setDataKos(data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKos();
  }, [fetchKos]);

  const handleTambahKos = useCallback(
    async (kosBaru) => {
      try {
        setErrorMsg('');
        const validasi = validateKosInput(kosBaru);
        if (!validasi.valid) {
          throw new Error(validasi.errors.join(', '));
        }

        const payloadBackend = {
          namaKos: kosBaru.nama,
          tipeKos: kosBaru.tipe,
          hargaPerBulan: kosBaru.harga,
          lokasi: kosBaru.lokasi,
          tersedia: kosBaru.tersedia,
        };

        const res = await fetch(API_URL, {
          method: 'POST',
          headers: getAuthHeaders(true),
          body: JSON.stringify(payloadBackend),
        });

        const result = await res.json();
        if (!res.ok) {
          const pesan = Array.isArray(result.message)
            ? result.message.join(', ')
            : result.message;
          throw new Error(
            res.status === 401
              ? '401 Unauthorized: Anda harus login terlebih dahulu untuk menambah kos!'
              : pesan || 'Gagal menambahkan data kos'
          );
        }

        setDataKos((prev) => [...prev, result]);
        return true;
      } catch (err) {
        setErrorMsg(err.message);
        return false;
      }
    },
    [getAuthHeaders]
  );

  const handleEditKos = useCallback(
    async (id, dataUpdate) => {
      try {
        setErrorMsg('');
        const res = await fetch(`${API_URL}/${id}`, {
          method: 'PATCH',
          headers: getAuthHeaders(true),
          body: JSON.stringify(dataUpdate),
        });

        const result = await res.json();
        if (!res.ok) {
          const pesan = Array.isArray(result.message)
            ? result.message.join(', ')
            : result.message;
          throw new Error(
            res.status === 401
              ? '401 Unauthorized: Token tidak valid atau belum login!'
              : pesan || 'Gagal mengubah data kos'
          );
        }

        setDataKos((prev) =>
          prev.map((item) => (item.id === id ? result : item))
        );
        return true;
      } catch (err) {
        setErrorMsg(err.message);
        return false;
      }
    },
    [getAuthHeaders]
  );

  const handleHapusKos = useCallback(
    async (id) => {
      try {
        setErrorMsg('');
        const res = await fetch(`${API_URL}/${id}`, {
          method: 'DELETE',
          headers: getAuthHeaders(false),
        });

        if (!res.ok) {
          const result = await res.json();
          throw new Error(
            res.status === 401
              ? '401 Unauthorized: Token tidak valid atau belum login!'
              : result.message || 'Gagal menghapus data kos'
          );
        }

        setDataKos((prev) => prev.filter((item) => item.id !== id));
      } catch (err) {
        setErrorMsg(err.message);
      }
    },
    [getAuthHeaders]
  );

  return (
    <div className="bg-light min-vh-100 d-flex flex-column">
      <Navbar />
      <div className="container mb-5 flex-grow-1">
        {/* Card Autentikasi JWT */}
        <div className="card shadow-sm mb-4 border-primary">
          <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
            <span className="fw-bold">Autentikasi Admin KosHunter (JWT Auth)</span>
            <span className={`badge ${token ? 'bg-success' : 'bg-warning text-dark'}`}>
              {token ? 'Status: Authenticated (JWT Aktif)' : 'Status: Belum Login (Guest)'}
            </span>
          </div>
          <div className="card-body">
            {token && user ? (
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <p className="mb-1">
                    Login sebagai: <strong>{user.nama}</strong> ({user.email})
                  </p>
                  <small className="text-muted text-break d-block">
                    JWT Token: <code>{token.substring(0, 45)}...</code>
                  </small>
                </div>
                <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="row g-2 align-items-end">
                {isRegisterMode && (
                  <div className="col-md-3">
                    <label className="form-label small mb-1">Nama Lengkap</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Contoh: Lauza Nabil"
                      value={authForm.nama}
                      onChange={(e) =>
                        setAuthForm({ ...authForm, nama: e.target.value })
                      }
                      required
                    />
                  </div>
                )}
                <div className={isRegisterMode ? 'col-md-3' : 'col-md-4'}>
                  <label className="form-label small mb-1">Email</label>
                  <input
                    type="email"
                    className="form-control form-control-sm"
                    placeholder="admin@koshunter.id"
                    value={authForm.email}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className={isRegisterMode ? 'col-md-3' : 'col-md-4'}>
                  <label className="form-label small mb-1">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Minimal 6 karakter"
                    value={authForm.password}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, password: e.target.value })
                    }
                    required
                  />
                </div>
                <div className={isRegisterMode ? 'col-md-3 d-flex gap-2' : 'col-md-4 d-flex gap-2'}>
                  <button type="submit" className="btn btn-primary btn-sm flex-grow-1">
                    {isRegisterMode ? 'Daftar Akun' : 'Login'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      setIsRegisterMode(!isRegisterMode);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                  >
                    {isRegisterMode ? 'Ke Login' : 'Register'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <SummaryCard totalKos={dataKos.length} />

        {/* Komponen BAB 7 AJAX */}
        <TestimonialList />

        {successMsg && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            {successMsg}
            <button
              type="button"
              className="btn-close"
              onClick={() => setSuccessMsg('')}
            ></button>
          </div>
        )}

        {errorMsg && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            <strong>Error API:</strong> {errorMsg}
            <button
              type="button"
              className="btn-close"
              onClick={() => setErrorMsg('')}
            ></button>
          </div>
        )}

        <KosForm onTambahKos={handleTambahKos} />

        {/* Bar Pencarian Debounced & Filter Tipe Kos */}
        <div className="card shadow-sm mb-3">
          <div className="card-body py-2">
            <div className="row g-2 align-items-center">
              <div className="col-md-8">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Cari nama kos atau lokasi (debounced 300ms)..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={tipeFilter}
                  onChange={(e) => {
                    setTipeFilter(e.target.value);
                    setVisibleCount(ITEMS_PER_PAGE);
                  }}
                >
                  <option value="Semua">Semua Tipe Kos</option>
                  <option value="Putra">Khusus Putra</option>
                  <option value="Putri">Khusus Putri</option>
                  <option value="Campur">Campur</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2 text-muted">Menghubungkan ke backend NestJS...</p>
          </div>
        ) : (
          <>
            <KosList
              dataKos={paginatedKos}
              onEditKos={handleEditKos}
              onHapusKos={handleHapusKos}
            />

            {/* Kontrol Pagination / Load More */}
            {filteredKos.length > ITEMS_PER_PAGE && (
              <div className="d-flex justify-content-between align-items-center mt-3">
                <small className="text-muted">
                  Menampilkan {paginatedKos.length} dari {filteredKos.length} data kos
                </small>
                {visibleCount < filteredKos.length ? (
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                  >
                    Muat Lebih Banyak (Load More)
                  </button>
                ) : (
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setVisibleCount(ITEMS_PER_PAGE)}
                  >
                    Tampilkan Lebih Sedikit
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <footer className="text-center py-3 text-muted border-top bg-white mt-auto">
        <small>&copy; 2026 KosHunter - Aplikasi KosHunter</small>
      </footer>
    </div>
  );
}