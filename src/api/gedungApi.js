import { apiRequest } from './client';

export function getAllGedung() {
  return apiRequest('/gedung');
}

export function getGedungById(id) {
  return apiRequest(`/gedung/${id}`);
}

export function createGedung(payload) {
  return apiRequest('/gedung', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateGedung(id, payload) {
  return apiRequest(`/gedung/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteGedung(id) {
  return apiRequest(`/gedung/${id}`, {
    method: 'DELETE',
  });
}
