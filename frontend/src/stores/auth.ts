import { create } from 'zustand';
import type { User } from '../types';

type AuthState = {
  token: string | null;
  user: User | null;
  setSession: (token: string, user: User) => void;
  updateUser: (user: User) => void;
  logout: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  token: localStorage.getItem('taskflow-token'),
  user: localStorage.getItem('taskflow-user') ? JSON.parse(localStorage.getItem('taskflow-user')!) : null,
  setSession: (token, user) => {
    localStorage.setItem('taskflow-token', token);
    localStorage.setItem('taskflow-user', JSON.stringify(user));
    set({ token, user });
  },
  updateUser: (user) => {
    localStorage.setItem('taskflow-user', JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('taskflow-token');
    localStorage.removeItem('taskflow-user');
    set({ token: null, user: null });
  }
}));
