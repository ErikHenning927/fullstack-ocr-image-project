import axios from 'axios';

import type { Photo } from './types';

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export async function uploadPhoto(payload: {
  employeeId: string;
  capturedAt: string;
  image: File;
  location: string;
  classification: string;
}) {
  const formData = new FormData();
  formData.append('employeeId', payload.employeeId);
  formData.append('capturedAt', payload.capturedAt);
  formData.append('image', payload.image);
  formData.append('location', payload.location);
  formData.append('classification', payload.classification);

  const response = await api.post('/photos', formData);
  return response.data;
}

export async function listPhotos(filters: { year?: number; month?: number; startDate?: string; endDate?: string }) {
  const response = await api.get<Photo[]>('/photos', {
    params: filters,
  });
  return response.data;
}

export async function checkEmployee(id: string) {
  const response = await api.get(`/employees/check?id=${id}`);
  return response.data;
}

export async function deletePhoto(id: number) {
  const response = await api.delete(`/photos/${id}`);
  return response.data;
}

export async function deleteMultiplePhotos(ids: number[]) {
  const response = await api.post('/photos/delete-multiple', ids);
  return response.data;
}

export async function deleteAllPhotos() {
  const response = await api.delete('/photos');
  return response.data;
}
