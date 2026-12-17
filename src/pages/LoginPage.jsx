import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname || '/kamar';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Username/email dan password wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login(identifier.trim(), password);
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa kembali akun Anda.');
      setSubmitting(false);
    }
  }

  function fillDemo(demoUser, demoPass) {
    setIdentifier(demoUser);
    setPassword(demoPass);
    setError('');
  }

  return (
    <section className="animate-in" aria-labelledby="login-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Autentikasi &amp; JWT</span>
          <h1 id="login-heading">Masuk ke Sistem</h1>
          <p className="page-subtitle">
            Login untuk mengakses halaman terproteksi, menyimpan token JWT, dan melakukan CRUD data.
          </p>
        </div>
      </div>

      {location.state?.from && !isAuthenticated && (
        <div className="card" role="status" style={{ marginBottom: '1.25rem', borderColor: 'var(--warning)' }}>
          Halaman <code>{location.state.from.pathname}</code> wajib login terlebih dahulu.
        </div>
      )}

      {isAuthenticated && (
        <div className="card" style={{ marginBottom: '1.25rem', borderColor: 'var(--success)' }}>
          Anda sudah login sebagai <strong>{user.username}</strong> (role:{' '}
          <strong>{user.role}</strong>).{' '}
          <Link to="/kamar">Lanjut ke Daftar Kamar &rarr;</Link>
        </div>
      )}

      <div className="bento-grid">
        <form className="card bento-wide" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="login-identifier">
              Username atau Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="login-identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="Contoh: admin atau user"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">
              Password <span aria-hidden="true">*</span>
            </label>
            <div className="actions-row">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                style={{ flex: 1 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
          </div>

          <div className="actions-row">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Memproses...' : 'Masuk'}
            </button>
            <Link to="/register" className="btn btn-outline">
              Belum punya akun? Register
            </Link>
          </div>
        </form>

        <aside className="card bento-side" aria-label="Akun demo untuk pengujian">
          <h2>Akun Demo (RBAC)</h2>
          <p className="hint">
            Gunakan akun berikut untuk menguji hak akses <strong>admin</strong> (bisa hapus) dan{' '}
            <strong>user</strong> (tidak bisa hapus):
          </p>

          <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
            <div
              style={{
                padding: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
              }}
            >
              <div>
                <strong>Admin</strong> <span className="badge badge-success">CRUD + Hapus</span>
              </div>
              <div className="hint" style={{ margin: '0.25rem 0 0.5rem' }}>
                Username: <code>admin</code> &bull; Password: <code>admin123</code>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('admin', 'admin123')}
              >
                Isi Akun Admin
              </button>
            </div>

            <div
              style={{
                padding: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
              }}
            >
              <div>
                <strong>User Biasa</strong> <span className="badge badge-warning">Tanpa Hapus</span>
              </div>
              <div className="hint" style={{ margin: '0.25rem 0 0.5rem' }}>
                Username: <code>user</code> &bull; Password: <code>user123</code>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('user', 'user123')}
              >
                Isi Akun User
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
