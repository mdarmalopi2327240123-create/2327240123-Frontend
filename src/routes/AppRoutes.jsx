import { Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import KamarListPage from '@/pages/KamarListPage';
import KamarDetailPage from '@/pages/KamarDetailPage';
import KamarFormPage from '@/pages/KamarFormPage';
import GedungListPage from '@/pages/GedungListPage';
import GedungDetailPage from '@/pages/GedungDetailPage';
import GedungFormPage from '@/pages/GedungFormPage';
import RegisterPage from '@/pages/RegisterPage';
import FormDataPage from '@/pages/FormDataPage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Halaman yang wajib login */}
        <Route
          path="/kamar"
          element={
            <ProtectedRoute>
              <KamarListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kamar/tambah"
          element={
            <ProtectedRoute>
              <KamarFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kamar/:id"
          element={
            <ProtectedRoute>
              <KamarDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kamar/:id/edit"
          element={
            <ProtectedRoute>
              <KamarFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gedung"
          element={
            <ProtectedRoute>
              <GedungListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gedung/tambah"
          element={
            <ProtectedRoute>
              <GedungFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gedung/:id"
          element={
            <ProtectedRoute>
              <GedungDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gedung/:id/edit"
          element={
            <ProtectedRoute>
              <GedungFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form-data"
          element={
            <ProtectedRoute>
              <FormDataPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
