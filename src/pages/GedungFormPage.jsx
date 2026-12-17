import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createGedung, getGedungById, updateGedung } from '@/api/gedungApi';

export default function GedungFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await getGedungById(id);
        if (!active) return;
        setKode(data.kode || '');
        setNama(data.nama || '');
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
  }, [id, isEdit]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = { kode: kode.trim(), nama: nama.trim() };
      if (isEdit) {
        await updateGedung(id, payload);
        navigate(`/gedung/${id}`);
      } else {
        const created = await createGedung(payload);
        navigate(`/gedung/${created._id || ''}`);
      }
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data gedung');
      setSubmitting(false);
    }
  }

  if (loading) return <p role="status">Memuat formulir gedung...</p>;

  return (
    <section aria-labelledby="gedung-form-heading">
      <div className="page-header">
        <h1 id="gedung-form-heading">{isEdit ? 'Edit Gedung' : 'Tambah Gedung Baru'}</h1>
        <Link to="/gedung" className="btn btn-outline">
          &larr; Kembali
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="kode">
            Kode Gedung <span aria-hidden="true">*</span>
          </label>
          <input
            id="kode"
            name="kode"
            type="text"
            required
            placeholder="Contoh: GD-A"
            autocorrect="off"
            spellCheck={false}
            value={kode}
            onChange={(e) => setKode(e.target.value)}
          />
          <span className="hint">Akan otomatis disimpan dalam huruf kapital oleh API.</span>
        </div>

        <div className="field">
          <label htmlFor="nama">
            Nama Gedung <span aria-hidden="true">*</span>
          </label>
          <input
            id="nama"
            name="nama"
            type="text"
            required
            placeholder="Contoh: Gedung Anggrek"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
        </div>

        <div className="actions-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Gedung'}
          </button>
          <Link to="/gedung" className="btn btn-outline">
            Batal
          </Link>
        </div>
      </form>
    </section>
  );
}
