import axios from 'axios';
import type { Task, User } from '../types';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('taskflow-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function login(email: string, password: string) {
  const { data } = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
  return data;
}

export async function register(name: string, email: string, password: string) {
  const { data } = await api.post<{ token: string; user: User }>('/auth/register', { name, email, password });
  return data;
}

export async function fetchTasks(params?: Record<string, string>) {
  const { data } = await api.get<{ tasks: Task[] }>('/tasks', { params });
  return data.tasks;
}
