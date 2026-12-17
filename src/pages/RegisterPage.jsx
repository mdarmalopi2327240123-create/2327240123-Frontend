import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const INITIAL_REGISTER = {
  akun: {
    namaLengkap: '',
    username: '',
    email: '',
    password: '',
    konfirmasiPassword: '',
  },
  alamat: {
    jalan: '',
    kota: '',
    provinsi: '',
    kodePos: '',
  },
  setujuSyarat: false,
};

function validateField(path, value, state) {
  switch (path) {
    case 'akun.namaLengkap':
      if (!value.trim()) return 'Nama lengkap wajib diisi.';
      if (value.trim().length < 3) return 'Nama lengkap minimal 3 karakter.';
      return '';
    case 'akun.username':
      if (!value.trim()) return 'Username wajib diisi.';
      if (!/^[a-zA-Z0-9_]{4,20}$/.test(value.trim())) {
        return 'Username 4–20 karakter (huruf, angka, atau underscore).';
      }
      return '';
    case 'akun.email':
      if (!value.trim()) return 'Email wajib diisi.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return 'Format email tidak valid (contoh: nama@domain.com).';
      }
      return '';
    case 'akun.password':
      if (!value) return 'Password wajib diisi.';
      if (value.length < 8) return 'Password minimal 8 karakter.';
      if (!/(?=.*[A-Za-z])(?=.*\d)/.test(value)) {
        return 'Password harus mengandung minimal 1 huruf dan 1 angka.';
      }
      return '';
    case 'akun.konfirmasiPassword':
      if (!value) return 'Konfirmasi password wajib diisi.';
      if (value !== state.akun.password) return 'Konfirmasi password tidak cocok.';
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
        return 'Kode pos harus terdiri dari 5 digit angka.';
      }
      return '';
    case 'setujuSyarat':
      if (!value) return 'Anda harus menyetujui syarat dan ketentuan.';
      return '';
    default:
      return '';
  }
}

const ALL_PATHS = [
  'akun.namaLengkap',
  'akun.username',
  'akun.email',
  'akun.password',
  'akun.konfirmasiPassword',
  'alamat.jalan',
  'alamat.kota',
  'alamat.provinsi',
  'alamat.kodePos',
  'setujuSyarat',
];

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

export default function RegisterPage() {
  const [form, setForm] = useState(INITIAL_REGISTER);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submittedUser, setSubmittedUser] = useState(null);
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);
  const { register } = useAuth();

  function updateNested(path, value) {
    setForm((prev) => {
      const keys = path.split('.');
      if (keys.length === 1) {
        return { ...prev, [keys[0]]: value };
      }
      const [group, field] = keys;
      return {
        ...prev,
        [group]: {
          ...prev[group],
          [field]: value,
        },
      };
    });

    // Clear error on input once resolved
    if (errors[path]) {
      setForm((latest) => {
        const msg = validateField(path, value, latest);
        setErrors((prev) => ({ ...prev, [path]: msg }));
        return latest;
      });
    }
  }

  function handleBlur(path) {
    setTouched((prev) => ({ ...prev, [path]: true }));
    const value = getNestedValue(form, path);
    const msg = validateField(path, value, form);
    setErrors((prev) => ({ ...prev, [path]: msg }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');
    const nextErrors = {};
    const nextTouched = {};

    for (const path of ALL_PATHS) {
      nextTouched[path] = true;
      const msg = validateField(path, getNestedValue(form, path), form);
      if (msg) nextErrors[path] = msg;
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    const firstErrorPath = ALL_PATHS.find((p) => nextErrors[p]);
    if (firstErrorPath) {
      const el = formRef.current?.querySelector(`[name="${firstErrorPath}"]`);
      el?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await register({
        namaLengkap: form.akun.namaLengkap.trim(),
        username: form.akun.username.trim(),
        email: form.akun.email.trim(),
        password: form.akun.password,
        alamat: {
          jalan: form.alamat.jalan.trim(),
          kota: form.alamat.kota.trim(),
          provinsi: form.alamat.provinsi.trim(),
          kodePos: form.alamat.kodePos.trim(),
        },
      });

      setSubmittedUser({
        ...form,
        akun: {
          namaLengkap: form.akun.namaLengkap.trim(),
          username: form.akun.username.trim(),
          email: form.akun.email.trim(),
          password: '••••••••',
        },
        alamat: {
          jalan: form.alamat.jalan.trim(),
          kota: form.alamat.kota.trim(),
          provinsi: form.alamat.provinsi.trim(),
          kodePos: form.alamat.kodePos.trim() || '-',
        },
        waktuDaftar: new Date().toLocaleString('id-ID'),
      });
    } catch (err) {
      setApiError(err.message || 'Gagal mendaftarkan akun');
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setForm(INITIAL_REGISTER);
    setErrors({});
    setTouched({});
    setSubmittedUser(null);
  }

  return (
    <section className="animate-in" aria-labelledby="register-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Kuis 3 &bull; Form &amp; Validasi</span>
          <h1 id="register-heading">Form Registrasi Pengguna</h1>
          <p className="page-subtitle">
            Validasi sisi klien (on blur &amp; submit) dengan struktur state bersarang (<code>akun.*</code> dan <code>alamat.*</code>).
          </p>
        </div>
        <Link to="/form-data" className="btn btn-outline">
          Lihat Form Data &rarr;
        </Link>
      </div>

      {submittedUser && (
        <div className="card" role="status" aria-live="polite" style={{ marginBottom: '1.5rem', borderColor: 'var(--success)' }}>
          <div className="page-header" style={{ marginBottom: '0.75rem' }}>
            <h2 style={{ margin: 0, color: 'var(--success)' }}>✓ Registrasi Berhasil Divalidasi</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>
              Daftar Lagi
            </button>
          </div>
          <dl className="detail-list">
            <dt>Nama Lengkap</dt>
            <dd>{submittedUser.akun.namaLengkap}</dd>
            <dt>Username</dt>
            <dd>@{submittedUser.akun.username}</dd>
            <dt>Email</dt>
            <dd>{submittedUser.akun.email}</dd>
            <dt>Alamat Lengkap</dt>
            <dd>
              {submittedUser.alamat.jalan}, {submittedUser.alamat.kota}, {submittedUser.alamat.provinsi}{' '}
              ({submittedUser.alamat.kodePos})
            </dd>
            <dt>Waktu</dt>
            <dd>{submittedUser.waktuDaftar}</dd>
          </dl>
        </div>
      )}

      <form ref={formRef} className="card form-card" noValidate onSubmit={handleSubmit}>
        {apiError && (
          <div className="alert alert-error" role="alert">
            {apiError}
          </div>
        )}
        <fieldset>
          <legend>Informasi Akun (state: akun.*)</legend>

          <div className="field">
            <label htmlFor="reg-nama">
              Nama Lengkap <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-nama"
              name="akun.namaLengkap"
              type="text"
              autoComplete="name"
              required
              aria-invalid={Boolean(touched['akun.namaLengkap'] && errors['akun.namaLengkap'])}
              aria-describedby="reg-nama-err"
              value={form.akun.namaLengkap}
              onChange={(e) => updateNested('akun.namaLengkap', e.target.value)}
              onBlur={() => handleBlur('akun.namaLengkap')}
            />
            {touched['akun.namaLengkap'] && errors['akun.namaLengkap'] && (
              <span id="reg-nama-err" className="field-error" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['akun.namaLengkap']}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-username">
              Username <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-username"
              name="akun.username"
              type="text"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              aria-invalid={Boolean(touched['akun.username'] && errors['akun.username'])}
              aria-describedby="reg-username-help reg-username-err"
              value={form.akun.username}
              onChange={(e) => updateNested('akun.username', e.target.value)}
              onBlur={() => handleBlur('akun.username')}
            />
            <span id="reg-username-help" className="hint">
              4–20 karakter: huruf, angka, atau underscore (_).
            </span>
            {touched['akun.username'] && errors['akun.username'] && (
              <span id="reg-username-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['akun.username']}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-email">
              Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-email"
              name="akun.email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              aria-invalid={Boolean(touched['akun.email'] && errors['akun.email'])}
              aria-describedby="reg-email-err"
              value={form.akun.email}
              onChange={(e) => updateNested('akun.email', e.target.value)}
              onBlur={() => handleBlur('akun.email')}
            />
            {touched['akun.email'] && errors['akun.email'] && (
              <span id="reg-email-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['akun.email']}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-password">
              Password <span aria-hidden="true">*</span>
            </label>
            <div className="actions-row">
              <input
                id="reg-password"
                name="akun.password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                style={{ flex: 1 }}
                aria-invalid={Boolean(touched['akun.password'] && errors['akun.password'])}
                aria-describedby="reg-password-help reg-password-err"
                value={form.akun.password}
                onChange={(e) => updateNested('akun.password', e.target.value)}
                onBlur={() => handleBlur('akun.password')}
              />
              <button
                type="button"
                className="btn btn-outline"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>
            <span id="reg-password-help" className="hint">
              Minimal 8 karakter, kombinasi huruf dan angka.
            </span>
            {touched['akun.password'] && errors['akun.password'] && (
              <span id="reg-password-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['akun.password']}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-konfirmasi">
              Konfirmasi Password <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-konfirmasi"
              name="akun.konfirmasiPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              aria-invalid={Boolean(
                touched['akun.konfirmasiPassword'] && errors['akun.konfirmasiPassword']
              )}
              aria-describedby="reg-konfirmasi-err"
              value={form.akun.konfirmasiPassword}
              onChange={(e) => updateNested('akun.konfirmasiPassword', e.target.value)}
              onBlur={() => handleBlur('akun.konfirmasiPassword')}
            />
            {touched['akun.konfirmasiPassword'] && errors['akun.konfirmasiPassword'] && (
              <span id="reg-konfirmasi-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['akun.konfirmasiPassword']}
              </span>
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend>Alamat Domisili (state: alamat.*)</legend>

          <div className="field">
            <label htmlFor="reg-jalan">
              Alamat Jalan <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-jalan"
              name="alamat.jalan"
              type="text"
              autoComplete="street-address"
              placeholder="Contoh: Jl. Sudirman No. 12"
              required
              aria-invalid={Boolean(touched['alamat.jalan'] && errors['alamat.jalan'])}
              aria-describedby="reg-jalan-err"
              value={form.alamat.jalan}
              onChange={(e) => updateNested('alamat.jalan', e.target.value)}
              onBlur={() => handleBlur('alamat.jalan')}
            />
            {touched['alamat.jalan'] && errors['alamat.jalan'] && (
              <span id="reg-jalan-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['alamat.jalan']}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-kota">
              Kota / Kabupaten <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-kota"
              name="alamat.kota"
              type="text"
              autoComplete="address-level2"
              placeholder="Contoh: Palembang"
              required
              aria-invalid={Boolean(touched['alamat.kota'] && errors['alamat.kota'])}
              aria-describedby="reg-kota-err"
              value={form.alamat.kota}
              onChange={(e) => updateNested('alamat.kota', e.target.value)}
              onBlur={() => handleBlur('alamat.kota')}
            />
            {touched['alamat.kota'] && errors['alamat.kota'] && (
              <span id="reg-kota-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['alamat.kota']}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-provinsi">
              Provinsi <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-provinsi"
              name="alamat.provinsi"
              type="text"
              autoComplete="address-level1"
              placeholder="Contoh: Sumatera Selatan"
              required
              aria-invalid={Boolean(touched['alamat.provinsi'] && errors['alamat.provinsi'])}
              aria-describedby="reg-provinsi-err"
              value={form.alamat.provinsi}
              onChange={(e) => updateNested('alamat.provinsi', e.target.value)}
              onBlur={() => handleBlur('alamat.provinsi')}
            />
            {touched['alamat.provinsi'] && errors['alamat.provinsi'] && (
              <span id="reg-provinsi-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['alamat.provinsi']}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-kodepos">Kode Pos (Opsional)</label>
            <input
              id="reg-kodepos"
              name="alamat.kodePos"
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              placeholder="5 digit, contoh: 30126"
              aria-invalid={Boolean(touched['alamat.kodePos'] && errors['alamat.kodePos'])}
              aria-describedby="reg-kodepos-err"
              value={form.alamat.kodePos}
              onChange={(e) => updateNested('alamat.kodePos', e.target.value)}
              onBlur={() => handleBlur('alamat.kodePos')}
            />
            {touched['alamat.kodePos'] && errors['alamat.kodePos'] && (
              <span id="reg-kodepos-err" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                {errors['alamat.kodePos']}
              </span>
            )}
          </div>
        </fieldset>

        <div className="field">
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="setujuSyarat"
              checked={form.setujuSyarat}
              aria-invalid={Boolean(touched.setujuSyarat && errors.setujuSyarat)}
              onChange={(e) => updateNested('setujuSyarat', e.target.checked)}
              onBlur={() => handleBlur('setujuSyarat')}
              style={{ minBlockSize: 'auto', inlineSize: '1.125rem', blockSize: '1.125rem' }}
            />
            <span>Saya menyetujui syarat dan ketentuan pendaftaran.</span>
          </label>
          {touched.setujuSyarat && errors.setujuSyarat && (
            <span style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
              {errors.setujuSyarat}
            </span>
          )}
        </div>

        <div className="actions-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Mendaftarkan...' : 'Daftar Sekarang'}
          </button>
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            Reset Form
          </button>
        </div>
      </form>
    </section>
  );
}
