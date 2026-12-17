import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="card" role="status">
        Memeriksa sesi login...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <section className="card alert alert-error" role="alert">
        <h1>403 &mdash; Akses Ditolak</h1>
        <p>Halaman ini hanya dapat diakses oleh pengguna dengan role <strong>admin</strong>.</p>
      </section>
    );
  }

  return children;
}
