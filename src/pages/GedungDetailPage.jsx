import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteGedung, getGedungById } from '@/api/gedungApi';
import { useAuth } from '@/context/AuthContext';

export default function GedungDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [gedung, setGedung] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getGedungById(id);
        if (active) setGedung(data);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat detail gedung');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Hapus gedung ${gedung?.nama}?`)) return;
    setDeleting(true);
    try {
      await deleteGedung(id);
      navigate('/gedung');
    } catch (err) {
      setError(err.message || 'Gagal menghapus gedung');
      setDeleting(false);
    }
  }

  if (loading) return <p role="status">Memuat detail gedung...</p>;

  if (error) {
    return (
      <div>
        <div className="alert alert-error" role="alert">
          {error}
        </div>
        <Link to="/gedung" className="btn btn-outline">
          &larr; Kembali ke Daftar Gedung
        </Link>
      </div>
    );
  }

  return (
    <section aria-labelledby="gedung-detail-heading">
      <div className="page-header">
        <h1 id="gedung-detail-heading">
          [{gedung.kode}] {gedung.nama}
        </h1>
        <div className="actions-row">
          <Link to="/gedung" className="btn btn-outline">
            &larr; Kembali
          </Link>
          <Link to={`/gedung/${id}/edit`} className="btn btn-primary">
            Edit Gedung
          </Link>
          {isAdmin ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Menghapus...' : 'Hapus'}
            </button>
          ) : (
            <span className="badge badge-neutral" title="Hanya role admin yang bisa menghapus data">
              Hapus khusus admin
            </span>
          )}
        </div>
      </div>

      <div className="card">
        <dl className="detail-list">
          <dt>ID</dt>
          <dd><code>{gedung._id}</code></dd>

          <dt>Kode Gedung</dt>
          <dd>{gedung.kode}</dd>

          <dt>Nama Gedung</dt>
          <dd>{gedung.nama}</dd>

          <dt>Dibuat Pada</dt>
          <dd>{gedung.createdAt ? new Date(gedung.createdAt).toLocaleString('id-ID') : '-'}</dd>
        </dl>
      </div>
    </section>
  );
}
