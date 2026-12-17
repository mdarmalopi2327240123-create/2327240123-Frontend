import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createKamar, getKamarById, updateKamar } from '@/api/kamarApi';
import { getAllGedung } from '@/api/gedungApi';

const INITIAL_FORM = {
  nomorKamar: '',
  namaKamar: '',
  hargaPerMalam: '',
  status: 'tersedia',
  kasur: '',
  pemandangan: '',
  gedungId: '',
};

export default function KamarFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [gedungList, setGedungList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      setError('');
      try {
        const gedungData = await getAllGedung();
        if (!active) return;
        setGedungList(Array.isArray(gedungData) ? gedungData : []);

        if (isEdit) {
          const kamar = await getKamarById(id);
          if (!active) return;
          setForm({
            nomorKamar: kamar.nomorKamar || '',
            namaKamar: kamar.namaKamar || '',
            hargaPerMalam: kamar.hargaPerMalam ?? '',
            status: kamar.status || 'Tersedia',
            kasur: kamar.fasilitas?.kasur || '',
            pemandangan: kamar.fasilitas?.pemandangan || '',
            gedungId: kamar.gedungId?._id || kamar.gedungId || '',
          });
        } else if (gedungData.length > 0) {
          setForm((prev) => ({ ...prev, gedungId: gedungData[0]._id }));
        }
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat data formulir');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === 'hargaPerMalam') {
      const digitsOnly = value.replace(/\D/g, '');
      setForm((prev) => ({ ...prev, hargaPerMalam: digitsOnly }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      nomorKamar: form.nomorKamar.trim(),
      namaKamar: form.namaKamar.trim(),
      hargaPerMalam: Number(form.hargaPerMalam),
      status: form.status.trim(),
      fasilitas: {
        kasur: form.kasur.trim(),
        pemandangan: form.pemandangan.trim(),
      },
      gedungId: form.gedungId,
    };

    try {
      if (isEdit) {
        await updateKamar(id, payload);
        navigate(`/kamar/${id}`);
      } else {
        const created = await createKamar(payload);
        navigate(`/kamar/${created._id || ''}`);
      }
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data kamar');
      setSubmitting(false);
    }
  }

  if (loading) return <p role="status">Memuat formulir kamar...</p>;

  return (
    <section aria-labelledby="kamar-form-heading">
      <div className="page-header">
        <h1 id="kamar-form-heading">{isEdit ? 'Edit Kamar' : 'Tambah Kamar Baru'}</h1>
        <Link to="/kamar" className="btn btn-outline">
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
          <label htmlFor="nomorKamar">
            Nomor Kamar <span aria-hidden="true">*</span>
          </label>
          <input
            id="nomorKamar"
            name="nomorKamar"
            type="text"
            required
            autocorrect="off"
            spellCheck={false}
            value={form.nomorKamar}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label htmlFor="namaKamar">
            Nama Kamar <span aria-hidden="true">*</span>
          </label>
          <input
            id="namaKamar"
            name="namaKamar"
            type="text"
            required
            value={form.namaKamar}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label htmlFor="hargaPerMalam">
            Harga per Malam (IDR) <span aria-hidden="true">*</span>
          </label>
          <input
            id="hargaPerMalam"
            name="hargaPerMalam"
            type="text"
            inputMode="numeric"
            pattern="\d+"
            required
            placeholder="Contoh: 500000 (bisa langsung tempel / paste)"
            aria-describedby="harga-help"
            value={form.hargaPerMalam}
            onChange={handleChange}
          />
          <span id="harga-help" className="hint">
            {form.hargaPerMalam
              ? `Preview: ${new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  maximumFractionDigits: 0,
                }).format(Number(form.hargaPerMalam))}`
              : 'Bisa ketik atau tempel angka (format Rp / titik otomatis dibersihkan).'}
          </span>
        </div>

        <div className="field">
          <label htmlFor="status">
            Status <span aria-hidden="true">*</span>
          </label>
          <select
            id="status"
            name="status"
            required
            value={form.status}
            onChange={handleChange}
          >
            <option value="tersedia">Tersedia</option>
            <option value="terisi">Terisi</option>
            <option value="perbaikan">Perbaikan</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="gedungId">
            Gedung <span aria-hidden="true">*</span>
          </label>
          <select
            id="gedungId"
            name="gedungId"
            required
            value={form.gedungId}
            onChange={handleChange}
          >
            <option value="">-- Pilih Gedung --</option>
            {gedungList.map((g) => (
              <option key={g._id} value={g._id}>
                [{g.kode}] {g.nama}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend>Fasilitas Kamar</legend>
          <div className="field">
            <label htmlFor="kasur">Tipe Kasur</label>
            <input
              id="kasur"
              name="kasur"
              type="text"
              placeholder="Contoh: Queen Bed"
              value={form.kasur}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="pemandangan">Pemandangan</label>
            <input
              id="pemandangan"
              name="pemandangan"
              type="text"
              placeholder="Contoh: Taman / Kota"
              value={form.pemandangan}
              onChange={handleChange}
            />
          </div>
        </fieldset>

        <div className="actions-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Kamar'}
          </button>
          <Link to="/kamar" className="btn btn-outline">
            Batal
          </Link>
        </div>
      </form>
    </section>
  );
}
