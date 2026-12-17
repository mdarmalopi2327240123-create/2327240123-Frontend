import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { deleteKamar, getAllKamar } from '@/api/kamarApi';
import StatusBadge from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';

const STATUS_CHIPS = [
  { label: 'Semua', value: '' },
  { label: 'Tersedia', value: 'tersedia' },
  { label: 'Terisi', value: 'terisi' },
  { label: 'Perbaikan', value: 'perbaikan' },
];

function formatRupiah(angka) {
  if (typeof angka !== 'number') return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka);
}

export default function KamarListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [kamarList, setKamarList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const { isAdmin } = useAuth();

  async function handleDeleteKamar(id, nomor) {
    if (!window.confirm(`Hapus kamar ${nomor}?`)) return;
    setError('');
    try {
      await deleteKamar(id);
      setKamarList((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || 'Gagal menghapus kamar');
    }
  }

  const activeStatus = searchParams.get('status') || '';
  const [nomorFilter, setNomorFilter] = useState(searchParams.get('nomorKamar') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || '');

  useEffect(() => {
    let active = true;

    async function fetchKamar() {
      setLoading(true);
      setError('');
      try {
        const data = await getAllKamar({
          status: searchParams.get('status') || undefined,
          nomorKamar: searchParams.get('nomorKamar') || undefined,
          sort: searchParams.get('sort') || undefined,
        });
        if (active) setKamarList(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || 'Gagal mengambil data kamar');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchKamar();
    return () => {
      active = false;
    };
  }, [searchParams]);

  function handleStatusChip(statusValue) {
    const next = new URLSearchParams(searchParams);
    if (statusValue) next.set('status', statusValue);
    else next.delete('status');
    setSearchParams(next);
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (nomorFilter.trim()) next.set('nomorKamar', nomorFilter.trim());
    else next.delete('nomorKamar');

    if (sortBy) next.set('sort', sortBy);
    else next.delete('sort');

    setSearchParams(next);
  }

  function handleReset() {
    setNomorFilter('');
    setSortBy('');
    setSearchParams({});
  }

  return (
    <section className="animate-in" aria-labelledby="kamar-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Inventaris Ruangan</span>
          <h1 id="kamar-heading">Daftar Kamar</h1>
          <p className="page-subtitle">
            Kelola kamar, cek tarif per malam, dan saring berdasarkan ketersediaan.
          </p>
        </div>
        <Link to="/kamar/tambah" className="btn btn-primary">
          + Tambah Kamar
        </Link>
      </div>

      <div className="toolbar">
        <div className="chip-group" role="group" aria-label="Filter cepat status kamar">
          {STATUS_CHIPS.map((chip) => {
            const isSelected = activeStatus.toLowerCase() === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                className={isSelected ? 'chip-btn active' : 'chip-btn'}
                aria-pressed={isSelected}
                onClick={() => handleStatusChip(chip.value)}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="segmented" role="group" aria-label="Mode tampilan">
          <button
            type="button"
            className={viewMode === 'grid' ? 'seg-btn active' : 'seg-btn'}
            aria-pressed={viewMode === 'grid'}
            onClick={() => setViewMode('grid')}
          >
            Kartu
          </button>
          <button
            type="button"
            className={viewMode === 'table' ? 'seg-btn active' : 'seg-btn'}
            aria-pressed={viewMode === 'table'}
            onClick={() => setViewMode('table')}
          >
            Tabel
          </button>
        </div>
      </div>

      <search>
        <form className="card filter-form" onSubmit={handleFilterSubmit}>
          <div className="field">
            <label htmlFor="filter-nomor">Cari Nomor Kamar</label>
            <input
              id="filter-nomor"
              name="nomorKamar"
              type="text"
              placeholder="Contoh: 101"
              value={nomorFilter}
              onChange={(e) => setNomorFilter(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="filter-sort">Urutkan</label>
            <select
              id="filter-sort"
              name="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="">Default</option>
              <option value="nomorKamar">Nomor Kamar (A-Z)</option>
              <option value="namaKamar">Nama Kamar (A-Z)</option>
              <option value="hargaPerMalam">Harga Terendah</option>
            </select>
          </div>

          <div className="actions-row">
            <button type="submit" className="btn btn-primary">
              Terapkan
            </button>
            <button type="button" className="btn btn-outline" onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>
      </search>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="cards-grid" role="status" aria-label="Memuat data kamar">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : kamarList.length === 0 ? (
        <div className="card">
          <p>Tidak ada data kamar yang cocok dengan filter saat ini.</p>
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            Tampilkan Semua Kamar
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="cards-grid">
          {kamarList.map((kamar) => (
            <article key={kamar._id} className="room-card card-interactive">
              <div>
                <div className="room-card-head">
                  <div>
                    <span className="room-number">Kamar {kamar.nomorKamar}</span>
                    <h2 className="room-title">{kamar.namaKamar}</h2>
                  </div>
                  <StatusBadge status={kamar.status} />
                </div>

                <p className="room-price" style={{ marginTop: '0.75rem' }}>
                  {formatRupiah(kamar.hargaPerMalam)} <span>/ malam</span>
                </p>

                <div className="tag-row" style={{ marginTop: '0.75rem' }}>
                  {kamar.fasilitas?.kasur && (
                    <span className="feature-tag">🛏️ {kamar.fasilitas.kasur}</span>
                  )}
                  {kamar.fasilitas?.pemandangan && (
                    <span className="feature-tag">🪟 {kamar.fasilitas.pemandangan}</span>
                  )}
                </div>
              </div>

              <div className="room-card-footer">
                <Link to={`/kamar/${kamar._id}`} className="btn btn-outline btn-sm">
                  Detail
                </Link>
                <div className="actions-row">
                  <Link to={`/kamar/${kamar._id}/edit`} className="btn btn-primary btn-sm">
                    Edit
                  </Link>
                  {isAdmin && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteKamar(kamar._id, kamar.nomorKamar)}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="kamar-table-caption"
          className="table-wrapper"
        >
          <table className="data-table">
            <caption id="kamar-table-caption">
              Menampilkan {kamarList.length} data kamar dari API UTS
            </caption>
            <thead>
              <tr>
                <th scope="col">Nomor Kamar</th>
                <th scope="col">Nama Kamar</th>
                <th scope="col">Harga / Malam</th>
                <th scope="col">Status</th>
                <th scope="col">Fasilitas</th>
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kamarList.map((kamar) => (
                <tr key={kamar._id}>
                  <th scope="row">{kamar.nomorKamar}</th>
                  <td data-label="Nama Kamar">{kamar.namaKamar}</td>
                  <td data-label="Harga / Malam">{formatRupiah(kamar.hargaPerMalam)}</td>
                  <td data-label="Status">
                    <StatusBadge status={kamar.status} />
                  </td>
                  <td data-label="Fasilitas">
                    {kamar.fasilitas?.kasur || '-'}
                    {kamar.fasilitas?.pemandangan ? ` • ${kamar.fasilitas.pemandangan}` : ''}
                  </td>
                  <td data-label="Aksi">
                    <div className="actions-row">
                      <Link to={`/kamar/${kamar._id}`} className="btn btn-outline btn-sm">
                        Detail
                      </Link>
                      <Link to={`/kamar/${kamar._id}/edit`} className="btn btn-outline btn-sm">
                        Edit
                      </Link>
                      {isAdmin && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteKamar(kamar._id, kamar.nomorKamar)}
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
