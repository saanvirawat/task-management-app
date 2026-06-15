import { create } from 'zustand';

type ThemeState = {
  theme: 'light' | 'dark';
  toggle: () => void;
  init: () => void;
};

const preferred = localStorage.getItem('taskflow-theme') as 'light' | 'dark' | null;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

export const useTheme = create<ThemeState>((set, get) => ({
  theme: preferred ?? (systemDark ? 'dark' : 'light'),
  toggle: () => {
    const theme = get().theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('taskflow-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    set({ theme });
  },
  init: () => document.documentElement.classList.toggle('dark', get().theme === 'dark')
}));
