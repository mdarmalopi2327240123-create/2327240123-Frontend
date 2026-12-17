import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllKamar } from '@/api/kamarApi';

const INITIAL_DATA = {
  tamu: {
    nama: '',
    nik: '',
    kontak: {
      email: '',
      noHp: '',
    },
  },
  alamat: {
    jalan: '',
    kota: '',
    provinsi: '',
    kodePos: '',
  },
  reservasi: {
    kamarId: '',
    tanggalCheckIn: '',
    jumlahMalam: '1',
    catatan: '',
  },
};

function getByPath(obj, path) {
  return path.split('.').reduce((acc, k) => acc?.[k], obj);
}

function setByPath(obj, path, value) {
  const keys = path.split('.');
  if (keys.length === 1) return { ...obj, [keys[0]]: value };
  const [head, ...rest] = keys;
  return {
    ...obj,
    [head]: setByPath(obj[head] || {}, rest.join('.'), value),
  };
}

function validateField(path, value) {
  switch (path) {
    case 'tamu.nama':
      if (!value.trim()) return 'Nama tamu wajib diisi.';
      if (value.trim().length < 3) return 'Nama minimal 3 karakter.';
      return '';
    case 'tamu.nik':
      if (!value.trim()) return 'NIK wajib diisi.';
      if (!/^\d{16}$/.test(value.trim())) return 'NIK harus tepat 16 digit angka.';
      return '';
    case 'tamu.kontak.email':
      if (!value.trim()) return 'Email wajib diisi.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Format email tidak valid.';
      return '';
    case 'tamu.kontak.noHp':
      if (!value.trim()) return 'Nomor HP wajib diisi.';
      if (!/^08\d{8,12}$/.test(value.trim())) {
        return 'Nomor HP harus diawali 08 dan berjumlah 10–14 digit.';
      }
      return '';
    case 'alamat.jalan':
      if (!value.trim()) return 'Alamat jalan wajib diisi.';
      return '';
    case 'alamat.kota':
      if (!value.trim()) return 'Kota / Kabupaten wajib diisi.';
      return '';
    case 'alamat.provinsi':
      if (!value.trim()) return 'Provinsi wajib diisi.';
      return '';
    case 'alamat.kodePos':
      if (value.trim() && !/^\d{5}$/.test(value.trim())) {
        return 'Kode pos harus 5 digit angka.';
      }
      return '';
    case 'reservasi.kamarId':
      if (!value) return 'Silakan pilih kamar.';
      return '';
    case 'reservasi.tanggalCheckIn':
      if (!value) return 'Tanggal check-in wajib diisi.';
      return '';
    case 'reservasi.jumlahMalam': {
      const n = Number(value);
      if (!value || Number.isNaN(n) || n < 1 || n > 30) {
        return 'Jumlah malam harus antara 1 hingga 30.';
      }
      return '';
    }
    default:
      return '';
  }
}

const VALIDATED_PATHS = [
  'tamu.nama',
  'tamu.nik',
  'tamu.kontak.email',
  'tamu.kontak.noHp',
  'alamat.jalan',
  'alamat.kota',
  'alamat.provinsi',
  'alamat.kodePos',
  'reservasi.kamarId',
  'reservasi.tanggalCheckIn',
  'reservasi.jumlahMalam',
];

export default function FormDataPage() {
  const [form, setForm] = useState(INITIAL_DATA);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [kamarList, setKamarList] = useState([]);
  const [records, setRecords] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const formRef = useRef(null);

  useEffect(() => {
    let active = true;
    getAllKamar()
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setKamarList(data);
        if (data.length > 0) {
          setForm((prev) =>
            prev.reservasi.kamarId
              ? prev
              : setByPath(prev, 'reservasi.kamarId', data[0]._id)
          );
        }
      })
      .catch(() => {
        // Tetap izinkan form berjalan meski API sedang offline
      });
    return () => {
      active = false;
    };
  }, []);

  function handleChange(path, value) {
    setForm((prev) => setByPath(prev, path, value));
    if (errors[path]) {
      setErrors((prev) => ({ ...prev, [path]: validateField(path, value) }));
    }
  }

  function handleBlur(path) {
    setTouched((prev) => ({ ...prev, [path]: true }));
    const msg = validateField(path, getByPath(form, path));
    setErrors((prev) => ({ ...prev, [path]: msg }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    const nextTouched = {};

    for (const path of VALIDATED_PATHS) {
      nextTouched[path] = true;
      const msg = validateField(path, getByPath(form, path));
      if (msg) nextErrors[path] = msg;
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    const firstErrorPath = VALIDATED_PATHS.find((p) => nextErrors[p]);
    if (firstErrorPath) {
      formRef.current?.querySelector(`[name="${firstErrorPath}"]`)?.focus();
      return;
    }

    const selectedKamar = kamarList.find((k) => k._id === form.reservasi.kamarId);
    const malam = Number(form.reservasi.jumlahMalam);
    const totalEstimasi = selectedKamar ? selectedKamar.hargaPerMalam * malam : 0;

    const newRecord = {
      id: crypto.randomUUID(),
      ...form,
      kamarLabel: selectedKamar
        ? `${selectedKamar.nomorKamar} - ${selectedKamar.namaKamar}`
        : form.reservasi.kamarId,
      totalEstimasi,
      createdAt: new Date().toLocaleTimeString('id-ID'),
    };

    setRecords((prev) => [newRecord, ...prev]);
    setStatusMsg(`Data tamu "${form.tamu.nama.trim()}" berhasil ditambahkan.`);
    setForm((prev) => ({
      ...INITIAL_DATA,
      reservasi: { ...INITIAL_DATA.reservasi, kamarId: prev.reservasi.kamarId },
    }));
    setErrors({});
    setTouched({});
  }

  return (
    <section className="animate-in" aria-labelledby="form-data-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Kuis 3 &bull; Form &amp; Validasi</span>
          <h1 id="form-data-heading">Form Data Tamu &amp; Reservasi</h1>
          <p className="page-subtitle">
            Mengelola state bersarang multi-level (<code>tamu.kontak.email</code>,{' '}
            <code>alamat.kota</code>, <code>reservasi.*</code>) dengan validasi sisi klien.
          </p>
        </div>
        <Link to="/register" className="btn btn-outline">
          &larr; Ke Form Register
        </Link>
      </div>

      {statusMsg && (
        <div
          className="card"
          role="status"
          aria-live="polite"
          style={{ marginBottom: '1.25rem', borderColor: 'var(--success)', color: 'var(--success)' }}
        >
          <strong>✓ {statusMsg}</strong>
        </div>
      )}

      <div className="bento-grid">
        <form ref={formRef} className="card bento-wide" noValidate onSubmit={handleSubmit}>
          <fieldset>
            <legend>Identitas &amp; Kontak Tamu (state: tamu.* &amp; tamu.kontak.*)</legend>

            <div className="field">
              <label htmlFor="tamu-nama">
                Nama Tamu <span aria-hidden="true">*</span>
              </label>
              <input
                id="tamu-nama"
                name="tamu.nama"
                type="text"
                autoComplete="name"
                required
                aria-invalid={Boolean(touched['tamu.nama'] && errors['tamu.nama'])}
                aria-describedby="tamu-nama-err"
                value={form.tamu.nama}
                onChange={(e) => handleChange('tamu.nama', e.target.value)}
                onBlur={() => handleBlur('tamu.nama')}
              />
              {touched['tamu.nama'] && errors['tamu.nama'] && (
                <span id="tamu-nama-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['tamu.nama']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="tamu-nik">
                NIK (16 Digit) <span aria-hidden="true">*</span>
              </label>
              <input
                id="tamu-nik"
                name="tamu.nik"
                type="text"
                inputMode="numeric"
                maxLength={16}
                placeholder="16 digit angka"
                required
                aria-invalid={Boolean(touched['tamu.nik'] && errors['tamu.nik'])}
                aria-describedby="tamu-nik-err"
                value={form.tamu.nik}
                onChange={(e) => handleChange('tamu.nik', e.target.value)}
                onBlur={() => handleBlur('tamu.nik')}
              />
              {touched['tamu.nik'] && errors['tamu.nik'] && (
                <span id="tamu-nik-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['tamu.nik']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="tamu-email">
                Email Kontak <span aria-hidden="true">*</span>
              </label>
              <input
                id="tamu-email"
                name="tamu.kontak.email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                spellCheck={false}
                required
                aria-invalid={Boolean(
                  touched['tamu.kontak.email'] && errors['tamu.kontak.email']
                )}
                aria-describedby="tamu-email-err"
                value={form.tamu.kontak.email}
                onChange={(e) => handleChange('tamu.kontak.email', e.target.value)}
                onBlur={() => handleBlur('tamu.kontak.email')}
              />
              {touched['tamu.kontak.email'] && errors['tamu.kontak.email'] && (
                <span id="tamu-email-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['tamu.kontak.email']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="tamu-hp">
                Nomor HP <span aria-hidden="true">*</span>
              </label>
              <input
                id="tamu-hp"
                name="tamu.kontak.noHp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="Contoh: 081234567890"
                required
                aria-invalid={Boolean(
                  touched['tamu.kontak.noHp'] && errors['tamu.kontak.noHp']
                )}
                aria-describedby="tamu-hp-err"
                value={form.tamu.kontak.noHp}
                onChange={(e) => handleChange('tamu.kontak.noHp', e.target.value)}
                onBlur={() => handleBlur('tamu.kontak.noHp')}
              />
              {touched['tamu.kontak.noHp'] && errors['tamu.kontak.noHp'] && (
                <span id="tamu-hp-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['tamu.kontak.noHp']}
                </span>
              )}
            </div>
          </fieldset>

          <fieldset>
            <legend>Alamat Asal (state: alamat.*)</legend>

            <div className="field">
              <label htmlFor="data-jalan">
                Jalan <span aria-hidden="true">*</span>
              </label>
              <input
                id="data-jalan"
                name="alamat.jalan"
                type="text"
                autoComplete="street-address"
                required
                aria-invalid={Boolean(touched['alamat.jalan'] && errors['alamat.jalan'])}
                aria-describedby="data-jalan-err"
                value={form.alamat.jalan}
                onChange={(e) => handleChange('alamat.jalan', e.target.value)}
                onBlur={() => handleBlur('alamat.jalan')}
              />
              {touched['alamat.jalan'] && errors['alamat.jalan'] && (
                <span id="data-jalan-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['alamat.jalan']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="data-kota">
                Kota <span aria-hidden="true">*</span>
              </label>
              <input
                id="data-kota"
                name="alamat.kota"
                type="text"
                autoComplete="address-level2"
                required
                aria-invalid={Boolean(touched['alamat.kota'] && errors['alamat.kota'])}
                aria-describedby="data-kota-err"
                value={form.alamat.kota}
                onChange={(e) => handleChange('alamat.kota', e.target.value)}
                onBlur={() => handleBlur('alamat.kota')}
              />
              {touched['alamat.kota'] && errors['alamat.kota'] && (
                <span id="data-kota-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['alamat.kota']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="data-provinsi">
                Provinsi <span aria-hidden="true">*</span>
              </label>
              <input
                id="data-provinsi"
                name="alamat.provinsi"
                type="text"
                autoComplete="address-level1"
                required
                aria-invalid={Boolean(touched['alamat.provinsi'] && errors['alamat.provinsi'])}
                aria-describedby="data-provinsi-err"
                value={form.alamat.provinsi}
                onChange={(e) => handleChange('alamat.provinsi', e.target.value)}
                onBlur={() => handleBlur('alamat.provinsi')}
              />
              {touched['alamat.provinsi'] && errors['alamat.provinsi'] && (
                <span id="data-provinsi-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['alamat.provinsi']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="data-kodepos">Kode Pos (Opsional)</label>
              <input
                id="data-kodepos"
                name="alamat.kodePos"
                type="text"
                inputMode="numeric"
                maxLength={5}
                autoComplete="postal-code"
                aria-invalid={Boolean(touched['alamat.kodePos'] && errors['alamat.kodePos'])}
                aria-describedby="data-kodepos-err"
                value={form.alamat.kodePos}
                onChange={(e) => handleChange('alamat.kodePos', e.target.value)}
                onBlur={() => handleBlur('alamat.kodePos')}
              />
              {touched['alamat.kodePos'] && errors['alamat.kodePos'] && (
                <span id="data-kodepos-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['alamat.kodePos']}
                </span>
              )}
            </div>
          </fieldset>

          <fieldset>
            <legend>Detail Reservasi Kamar (state: reservasi.*)</legend>

            <div className="field">
              <label htmlFor="res-kamar">
                Pilih Kamar <span aria-hidden="true">*</span>
              </label>
              <select
                id="res-kamar"
                name="reservasi.kamarId"
                required
                aria-invalid={Boolean(touched['reservasi.kamarId'] && errors['reservasi.kamarId'])}
                aria-describedby="res-kamar-err"
                value={form.reservasi.kamarId}
                onChange={(e) => handleChange('reservasi.kamarId', e.target.value)}
                onBlur={() => handleBlur('reservasi.kamarId')}
              >
                <option value="">-- Pilih Kamar --</option>
                {kamarList.map((k) => (
                  <option key={k._id} value={k._id}>
                    {k.nomorKamar} &mdash; {k.namaKamar} (Rp{' '}
                    {Number(k.hargaPerMalam || 0).toLocaleString('id-ID')}/malam)
                  </option>
                ))}
              </select>
              {touched['reservasi.kamarId'] && errors['reservasi.kamarId'] && (
                <span id="res-kamar-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['reservasi.kamarId']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="res-checkin">
                Tanggal Check-in <span aria-hidden="true">*</span>
              </label>
              <input
                id="res-checkin"
                name="reservasi.tanggalCheckIn"
                type="date"
                required
                aria-invalid={Boolean(
                  touched['reservasi.tanggalCheckIn'] && errors['reservasi.tanggalCheckIn']
                )}
                aria-describedby="res-checkin-err"
                value={form.reservasi.tanggalCheckIn}
                onChange={(e) => handleChange('reservasi.tanggalCheckIn', e.target.value)}
                onBlur={() => handleBlur('reservasi.tanggalCheckIn')}
              />
              {touched['reservasi.tanggalCheckIn'] && errors['reservasi.tanggalCheckIn'] && (
                <span id="res-checkin-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['reservasi.tanggalCheckIn']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="res-malam">
                Jumlah Malam <span aria-hidden="true">*</span>
              </label>
              <input
                id="res-malam"
                name="reservasi.jumlahMalam"
                type="number"
                min={1}
                max={30}
                required
                aria-invalid={Boolean(
                  touched['reservasi.jumlahMalam'] && errors['reservasi.jumlahMalam']
                )}
                aria-describedby="res-malam-err"
                value={form.reservasi.jumlahMalam}
                onChange={(e) => handleChange('reservasi.jumlahMalam', e.target.value)}
                onBlur={() => handleBlur('reservasi.jumlahMalam')}
              />
              {touched['reservasi.jumlahMalam'] && errors['reservasi.jumlahMalam'] && (
                <span id="res-malam-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  {errors['reservasi.jumlahMalam']}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="res-catatan">Catatan Tambahan</label>
              <input
                id="res-catatan"
                name="reservasi.catatan"
                type="text"
                placeholder="Contoh: Minta kamar bebas asap rokok"
                value={form.reservasi.catatan}
                onChange={(e) => handleChange('reservasi.catatan', e.target.value)}
              />
            </div>
          </fieldset>

          <button type="submit" className="btn btn-primary">
            Simpan Data Tamu
          </button>
        </form>

        <aside className="bento-side" aria-label="Pratinjau state dan hasil input">
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h2>Pratinjau State Bersarang (Live)</h2>
            <p className="hint">Perubahan input langsung tercermin pada objek state:</p>
            <pre
              style={{
                margin: 0,
                padding: '0.875rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--surface-muted)',
                overflow: 'auto',
                fontSize: '0.8rem',
                maxBlockSize: '20rem',
              }}
            >
              {JSON.stringify(form, null, 2)}
            </pre>
          </div>

          <div className="card">
            <h2>Data Tersimpan ({records.length})</h2>
            {records.length === 0 ? (
              <p className="hint">Belum ada data yang disubmit pada sesi ini.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
                {records.map((rec) => (
                  <li
                    key={rec.id}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <strong>{rec.tamu.nama}</strong> <span className="hint">({rec.createdAt})</span>
                    <div className="hint">
                      {rec.alamat.kota}, {rec.alamat.provinsi} &bull; {rec.tamu.kontak.noHp}
                    </div>
                    <div style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>
                      Kamar: <strong>{rec.kamarLabel}</strong> ({rec.reservasi.jumlahMalam} malam)
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
