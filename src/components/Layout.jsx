import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

function getResolvedScheme() {
  const stored = localStorage.getItem('color-scheme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function Layout() {
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Manajemen Kamar & Gedung';
  const [scheme, setScheme] = useState(getResolvedScheme);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  useEffect(() => {
    function handleStorage(e) {
      if (e.key === 'color-scheme') {
        const next = e.newValue || 'light dark';
        const meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) meta.content = next;
        setScheme(getResolvedScheme());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function toggleTheme() {
    const current = getResolvedScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const systemPref = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="color-scheme"]');

    try {
      if (target === systemPref) {
        localStorage.removeItem('color-scheme');
        if (meta) meta.content = 'light dark';
      } else {
        localStorage.setItem('color-scheme', target);
        if (meta) meta.content = target;
      }
    } catch {
      if (meta) meta.content = target;
    }
    setScheme(target);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <NavLink to="/" className="site-logo">
            <span className="logo-mark" aria-hidden="true">KG</span>
            <span>{appTitle}</span>
          </NavLink>

          <div className="header-actions">
            <nav className="site-nav" aria-label="Navigasi utama">
              <ul className="site-menu">
                <li>
                  <NavLink
                    to="/"
                    end
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  >
                    Beranda
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/kamar"
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  >
                    Kamar
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/gedung"
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  >
                    Gedung
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/register"
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  >
                    Register
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/form-data"
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  >
                    Form Data
                  </NavLink>
                </li>
              </ul>
            </nav>

            {isAuthenticated ? (
              <div className="actions-row">
                <span className={isAdmin ? 'badge badge-success' : 'badge badge-neutral'}>
                  {user.username} ({user.role})
                </span>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Login
              </Link>
            )}

            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={scheme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              title={scheme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            >
              <span aria-hidden="true">{scheme === 'dark' ? '☀️' : '🌙'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>UTS PAW2 &bull; Vite + React Router</span>
          <span>
            Endpoint: <code>{import.meta.env.VITE_API_BASE_URL || '/api'}</code>
          </span>
        </div>
      </footer>
    </div>
  );
}
