import axios from 'axios';
import type { Application } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getApplications = async (): Promise<Application[]> => {
  const { data } = await api.get<Application[]>('/applications');
  return data;
};

export const getApplication = async (id: string): Promise<Application> => {
  const { data } = await api.get<Application>(`/applications/${id}`);
  return data;
};

export const createApplication = async (appData: Partial<Application>): Promise<Application> => {
  const { data } = await api.post<Application>('/applications', appData);
  return data;
};

export const updateApplication = async (id: string, appData: Partial<Application>): Promise<Application> => {
  const { data } = await api.put<Application>(`/applications/${id}`, appData);
  return data;
};

export const deleteApplication = async (id: string): Promise<void> => {
  await api.delete(`/applications/${id}`);
};
