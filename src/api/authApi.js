import { apiRequest } from './client';

export function loginApi(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function registerApi(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getMeApi() {
  return apiRequest('/auth/me');
}
