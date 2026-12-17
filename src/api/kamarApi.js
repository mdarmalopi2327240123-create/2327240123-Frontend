import { apiRequest } from './client';

export function getApiInfo() {
  return apiRequest('/');
}

export function getAllKamar(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.status) searchParams.set('status', params.status);
  if (params.nomorKamar) searchParams.set('nomorKamar', params.nomorKamar);
  if (params.namaKamar) searchParams.set('namaKamar', params.namaKamar);
  if (params.sort) searchParams.set('sort', params.sort);

  const qs = searchParams.toString();
  return apiRequest(`/kamar${qs ? `?${qs}` : ''}`);
}

export function getKamarById(id) {
  return apiRequest(`/kamar/${id}`);
}

export function createKamar(payload) {
  return apiRequest('/kamar', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateKamar(id, payload) {
  return apiRequest(`/kamar/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteKamar(id) {
  return apiRequest(`/kamar/${id}`, {
    method: 'DELETE',
  });
}
