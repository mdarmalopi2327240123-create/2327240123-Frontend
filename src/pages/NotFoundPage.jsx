import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="card" aria-labelledby="not-found-heading">
      <h1 id="not-found-heading">404 &mdash; Halaman Tidak Ditemukan</h1>
      <p>Rute yang Anda tuju tidak tersedia.</p>
      <Link to="/" className="btn btn-primary">
        Kembali ke Beranda
      </Link>
    </section>
  );
}
