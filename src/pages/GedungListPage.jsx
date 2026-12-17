import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteGedung, getAllGedung } from '@/api/gedungApi';
import { useAuth } from '@/context/AuthContext';

export default function GedungListPage() {
  const [gedungList, setGedungList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const { isAdmin } = useAuth();

  async function handleDeleteGedung(id, nama) {
    if (!window.confirm(`Hapus gedung ${nama}?`)) return;
    setError('');
    try {
      await deleteGedung(id);
      setGedungList((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || 'Gagal menghapus gedung');
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getAllGedung();
        if (active) setGedungList(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat data gedung');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="animate-in" aria-labelledby="gedung-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Properti &amp; Lokasi</span>
          <h1 id="gedung-heading">Daftar Gedung</h1>
          <p className="page-subtitle">
            Kelola gedung dan kode bangunan yang terhubung dengan setiap kamar.
          </p>
        </div>

        <div className="actions-row">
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

          <Link to="/gedung/tambah" className="btn btn-primary">
            + Tambah Gedung
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="cards-grid" role="status" aria-label="Memuat data gedung">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : gedungList.length === 0 ? (
        <div className="card">
          <p>Belum ada data gedung.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="cards-grid">
          {gedungList.map((gedung) => (
            <article key={gedung._id} className="room-card card-interactive">
              <div>
                <div className="room-card-head">
                  <div>
                    <span className="room-number">Kode {gedung.kode}</span>
                    <h2 className="room-title">{gedung.nama}</h2>
                  </div>
                  <span className="stat-icon" aria-hidden="true">🏢</span>
                </div>
                <p className="hint" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                  ID: <code>{gedung._id}</code>
                </p>
              </div>

              <div className="room-card-footer">
                <Link to={`/gedung/${gedung._id}`} className="btn btn-outline btn-sm">
                  Detail
                </Link>
                <div className="actions-row">
                  <Link to={`/gedung/${gedung._id}/edit`} className="btn btn-primary btn-sm">
                    Edit
                  </Link>
                  {isAdmin && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteGedung(gedung._id, gedung.nama)}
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
          aria-labelledby="gedung-table-caption"
          className="table-wrapper"
        >
          <table className="data-table">
            <caption id="gedung-table-caption">
              Menampilkan {gedungList.length} data gedung dari API UTS
            </caption>
            <thead>
              <tr>
                <th scope="col">Kode Gedung</th>
                <th scope="col">Nama Gedung</th>
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {gedungList.map((gedung) => (
                <tr key={gedung._id}>
                  <th scope="row">{gedung.kode}</th>
                  <td data-label="Nama Gedung">{gedung.nama}</td>
                  <td data-label="Aksi">
                    <div className="actions-row">
                      <Link to={`/gedung/${gedung._id}`} className="btn btn-outline btn-sm">
                        Detail
                      </Link>
                      <Link to={`/gedung/${gedung._id}/edit`} className="btn btn-outline btn-sm">
                        Edit
                      </Link>
                      {isAdmin && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteGedung(gedung._id, gedung.nama)}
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
