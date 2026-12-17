import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiInfo, getAllKamar } from '@/api/kamarApi';
import { getAllGedung } from '@/api/gedungApi';

export default function HomePage() {
  const [info, setInfo] = useState(null);
  const [stats, setStats] = useState({
    kamar: 0,
    gedung: 0,
    tersedia: 0,
    terisi: 0,
    perbaikan: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [apiInfo, kamarList, gedungList] = await Promise.all([
          getApiInfo(),
          getAllKamar(),
          getAllGedung(),
        ]);

        if (!active) return;

        setInfo(apiInfo);
        let tersedia = 0;
        let terisi = 0;
        let perbaikan = 0;

        for (const k of kamarList) {
          const st = (k.status || '').toLowerCase();
          if (st.includes('tersedia') || st.includes('kosong')) tersedia += 1;
          else if (st.includes('terisi') || st.includes('penuh')) terisi += 1;
          else perbaikan += 1;
        }

        setStats({
          kamar: kamarList.length,
          gedung: gedungList.length,
          tersedia,
          terisi,
          perbaikan,
        });
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat data dari API UTS');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const pctTersedia = stats.kamar > 0 ? Math.round((stats.tersedia / stats.kamar) * 100) : 0;
  const dashOffset = circumference - (pctTersedia / 100) * circumference;

  return (
    <section className="animate-in" aria-labelledby="home-heading">
      <div className="hero-banner">
        <div className="hero-content">
          <span className="hero-badge">● Terhubung ke API UTS</span>
          <h1 id="home-heading">{info?.topik || 'Manajemen Kamar & Gedung'}</h1>
          <p>
            Pantau ketersediaan kamar, kelola gedung, filter status secara instan, dan lakukan
            pembaruan data langsung dari antarmuka Vite modern.
          </p>
          <div className="actions-row">
            <Link to="/kamar" className="btn btn-hero">
              Jelajahi Kamar &rarr;
            </Link>
            <Link to="/kamar/tambah" className="btn btn-hero-ghost">
              + Tambah Kamar
            </Link>
            <Link to="/gedung/tambah" className="btn btn-hero-ghost">
              + Tambah Gedung
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <strong>Koneksi API bermasalah:</strong> {error}. Pastikan backend UTS berjalan di{' '}
          <code>{import.meta.env.VITE_API_TARGET || 'http://localhost:3000'}</code>.
        </div>
      )}

      {loading ? (
        <div className="bento-grid" role="status" aria-label="Memuat ringkasan data">
          <div className="skeleton-card bento-stat" />
          <div className="skeleton-card bento-stat" />
          <div className="skeleton-card bento-stat" />
        </div>
      ) : (
        <div className="bento-grid">
          <div className="card card-interactive bento-stat">
            <div className="stat-top">
              <p className="stat-label">Total Kamar</p>
              <span className="stat-icon" aria-hidden="true">🛏️</span>
            </div>
            <p className="stat-value">{stats.kamar}</p>
            <Link to="/kamar" className="stat-link">
              Kelola semua kamar &rarr;
            </Link>
          </div>

          <div className="card card-interactive bento-stat">
            <div className="stat-top">
              <p className="stat-label">Kamar Tersedia</p>
              <span className="stat-icon" aria-hidden="true">✨</span>
            </div>
            <p className="stat-value">{stats.tersedia}</p>
            <Link to="/kamar?status=tersedia" className="stat-link">
              Filter siap huni &rarr;
            </Link>
          </div>

          <div className="card card-interactive bento-stat">
            <div className="stat-top">
              <p className="stat-label">Total Gedung</p>
              <span className="stat-icon" aria-hidden="true">🏢</span>
            </div>
            <p className="stat-value">{stats.gedung}</p>
            <Link to="/gedung" className="stat-link">
              Lihat daftar gedung &rarr;
            </Link>
          </div>

          <div className="card bento-wide">
            <h2>Rasio Ketersediaan Kamar</h2>
            <div className="occupancy-wrap">
              <svg className="donut-svg" viewBox="0 0 112 112" aria-hidden="true">
                <defs>
                  <linearGradient id="donutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="var(--accent)" />
                  </linearGradient>
                </defs>
                <circle className="donut-bg" cx="56" cy="56" r={radius} />
                <circle
                  className="donut-fg"
                  cx="56"
                  cy="56"
                  r={radius}
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
                <text className="donut-text" x="56" y="56">
                  {pctTersedia}%
                </text>
              </svg>

              <ul className="legend-list">
                <li className="legend-item">
                  <span>
                    <span className="legend-dot" style={{ background: 'var(--success)' }} />
                    Tersedia
                  </span>
                  <strong>{stats.tersedia} kamar</strong>
                </li>
                <li className="legend-item">
                  <span>
                    <span className="legend-dot" style={{ background: 'var(--warning)' }} />
                    Terisi
                  </span>
                  <strong>{stats.terisi} kamar</strong>
                </li>
                <li className="legend-item">
                  <span>
                    <span className="legend-dot" style={{ background: 'var(--danger)' }} />
                    Perbaikan / Lainnya
                  </span>
                  <strong>{stats.perbaikan} kamar</strong>
                </li>
              </ul>
            </div>
          </div>

          <div className="card bento-side">
            <h2>Endpoint API UTS</h2>
            <p className="hint">
              Base URL: <code>{import.meta.env.VITE_API_BASE_URL || '/api'}</code>
            </p>
            {info?.daftar_endpoint?.length ? (
              <div className="endpoint-grid">
                {info.daftar_endpoint.map((ep) => (
                  <span key={ep} className="endpoint-pill">
                    {ep}
                  </span>
                ))}
              </div>
            ) : (
              <p className="hint">Belum ada daftar endpoint dari API.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
