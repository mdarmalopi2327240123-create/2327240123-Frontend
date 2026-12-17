import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteKamar, getKamarById } from '@/api/kamarApi';
import StatusBadge from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';

export default function KamarDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [kamar, setKamar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getKamarById(id);
        if (active) setKamar(data);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat detail kamar');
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
    if (!window.confirm(`Hapus kamar ${kamar?.nomorKamar}?`)) return;
    setDeleting(true);
    try {
      await deleteKamar(id);
      navigate('/kamar');
    } catch (err) {
      setError(err.message || 'Gagal menghapus kamar');
      setDeleting(false);
    }
  }

  if (loading) return <p role="status">Memuat detail kamar...</p>;

  if (error) {
    return (
      <div>
        <div className="alert alert-error" role="alert">
          {error}
        </div>
        <Link to="/kamar" className="btn btn-outline">
          &larr; Kembali ke Daftar Kamar
        </Link>
      </div>
    );
  }

  return (
    <section aria-labelledby="kamar-detail-heading">
      <div className="page-header">
        <h1 id="kamar-detail-heading">
          Kamar {kamar.nomorKamar} &mdash; {kamar.namaKamar}
        </h1>
        <div className="actions-row">
          <Link to="/kamar" className="btn btn-outline">
            &larr; Kembali
          </Link>
          <Link to={`/kamar/${id}/edit`} className="btn btn-primary">
            Edit Kamar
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
          <dd><code>{kamar._id}</code></dd>

          <dt>Nomor Kamar</dt>
          <dd>{kamar.nomorKamar}</dd>

          <dt>Nama Kamar</dt>
          <dd>{kamar.namaKamar}</dd>

          <dt>Harga per Malam</dt>
          <dd>
            {new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              maximumFractionDigits: 0,
            }).format(kamar.hargaPerMalam || 0)}
          </dd>

          <dt>Status</dt>
          <dd>
            <StatusBadge status={kamar.status} />
          </dd>

          <dt>Fasilitas Kasur</dt>
          <dd>{kamar.fasilitas?.kasur || '-'}</dd>

          <dt>Pemandangan</dt>
          <dd>{kamar.fasilitas?.pemandangan || '-'}</dd>

          <dt>Gedung</dt>
          <dd>
            {kamar.gedungId ? (
              <Link to={`/gedung/${kamar.gedungId._id || kamar.gedungId}`}>
                {kamar.gedungId.kode ? `[${kamar.gedungId.kode}] ` : ''}
                {kamar.gedungId.nama || kamar.gedungId}
              </Link>
            ) : (
              '-'
            )}
          </dd>
        </dl>
      </div>
    </section>
  );
}
