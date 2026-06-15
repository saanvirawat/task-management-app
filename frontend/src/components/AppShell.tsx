import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, LayoutDashboard, ListTodo, LogOut, Menu, Moon, Search, Shield, Sun, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { closeSocket, getSocket } from '../lib/socket';
import { useAuth } from '../stores/auth';
import { useTheme } from '../stores/theme';
import type { Notification, Task } from '../types';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'Tasks', icon: ListTodo },
  { to: '/admin', label: 'Admin', icon: Shield },
  { to: '/profile', label: 'Profile', icon: UserRound }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState<Array<{ userId: string; name: string }>>([]);
  const { token, user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get<{ notifications: Notification[] }>('/notifications')).data.notifications
  });

  useEffect(() => {
    if (!token) return;
    const socket = getSocket(token);
    socket.on('presence:update', setOnline);
    socket.on('task:created', (task: Task) => queryClient.setQueryData<Task[]>(['tasks'], (old = []) => [task, ...old]));
    socket.on('task:updated', (task: Task) => queryClient.setQueryData<Task[]>(['tasks'], (old = []) => old.map((item) => item._id === task._id ? task : item)));
    socket.on('task:deleted', ({ id }) => queryClient.setQueryData<Task[]>(['tasks'], (old = []) => old.filter((task) => task._id !== id)));
    socket.on('notification:new', () => queryClient.invalidateQueries({ queryKey: ['notifications'] }));
    socket.on('activity:new', () => queryClient.invalidateQueries({ queryKey: ['dashboard'] }));
    return () => {
      socket.off();
    };
  }, [queryClient, token]);

  const signOut = () => {
    closeSocket();
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-pearl text-slate-950 transition dark:bg-[#0b1020] dark:text-white">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white/90 p-4 backdrop-blur-xl transition dark:border-white/10 dark:bg-slate-950/90 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand text-white shadow-soft">T</div>
            <div>
              <p className="font-bold">TaskFlow</p>
              <p className="text-xs text-slate-500">Modern workspace</p>
            </div>
          </div>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar"><X size={20} /></button>
        </div>
        <nav className="mt-8 space-y-1">
          {nav.filter((item) => item.to !== '/admin' || user?.role === 'admin').map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'}`}>
              <item.icon size={18} /> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4 rounded-lg bg-slate-100 p-3 dark:bg-white/10">
          <p className="text-xs font-semibold uppercase text-slate-500">Online now</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {online.slice(0, 5).map((person) => <span key={person.userId} className="rounded-full bg-mint/10 px-2 py-1 text-xs text-mint">{person.name}</span>)}
          </div>
        </div>
      </aside>

      <main className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-pearl/80 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b1020]/80 md:px-8">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open sidebar"><Menu /></button>
            <div className="hidden h-10 w-80 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-slate-950 md:flex">
              <Search size={16} className="text-slate-400" />
              <input className="w-full bg-transparent text-sm outline-none" placeholder="Search tasks, tags, people" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="button bg-white text-slate-700 dark:bg-white/10 dark:text-white" onClick={toggle} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <button className="button bg-white text-slate-700 dark:bg-white/10 dark:text-white" aria-label="Notifications"><Bell size={17} /> <span>{notifications.filter((n) => !n.read).length}</span></button>
            <button className="button bg-slate-950 text-white dark:bg-white dark:text-slate-950" onClick={signOut}><LogOut size={17} /> Logout</button>
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-8">{children}</div>
      </main>
    </div>
  );
}
