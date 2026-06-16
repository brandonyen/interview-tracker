import axios from 'axios';
import type { Application } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

export const getApplications = async (): Promise<Application[]> => {
  const { data } = await api.get<Application[]>('/applications');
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
