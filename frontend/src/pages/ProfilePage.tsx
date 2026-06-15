import { useMutation, useQuery } from '@tanstack/react-query';
import { Camera, Save } from 'lucide-react';
import { useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../stores/auth';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name ?? '', title: user?.title ?? '', bio: user?.bio ?? '' });
  const { data } = useQuery({ queryKey: ['profile-stats'], queryFn: async () => (await api.get<{ stats: { assigned: number; completed: number; urgent: number } }>('/profile/stats')).data.stats });
  const save = useMutation({
    mutationFn: async () => (await api.patch('/profile', form)).data.user,
    onSuccess: updateUser
  });
  const avatar = useMutation({
    mutationFn: async (file: File) => {
      const body = new FormData();
      body.append('avatar', file);
      return (await api.post('/profile/avatar', body)).data.user;
    },
    onSuccess: updateUser
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="panel rounded-lg p-6">
        <div className="flex flex-col items-center text-center">
          <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-full bg-slate-200 text-3xl font-bold dark:bg-white/10">
            {user?.avatar ? <img src={user.avatar} className="h-full w-full object-cover" alt="" /> : user?.name?.[0]}
          </div>
          <h1 className="mt-4 text-2xl font-bold">{user?.name}</h1>
          <p className="text-sm text-slate-500">{user?.email}</p>
          <label className="button mt-4 cursor-pointer bg-slate-950 text-white dark:bg-white dark:text-slate-950">
            <Camera size={17} /> Upload avatar
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && avatar.mutate(e.target.files[0])} />
          </label>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg bg-slate-100 p-3 dark:bg-white/10"><p className="font-bold">{data?.assigned ?? 0}</p><p className="text-xs text-slate-500">Assigned</p></div>
          <div className="rounded-lg bg-slate-100 p-3 dark:bg-white/10"><p className="font-bold">{data?.completed ?? 0}</p><p className="text-xs text-slate-500">Done</p></div>
          <div className="rounded-lg bg-slate-100 p-3 dark:bg-white/10"><p className="font-bold">{data?.urgent ?? 0}</p><p className="text-xs text-slate-500">Urgent</p></div>
        </div>
      </section>
      <section className="panel rounded-lg p-6">
        <p className="text-sm font-semibold text-brand">Profile settings</p>
        <h2 className="mt-2 text-2xl font-bold">Keep your workspace identity current.</h2>
        <div className="mt-6 grid gap-3">
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" />
          <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" />
          <textarea className="min-h-36 rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-950" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Bio" />
        </div>
        <button className="button mt-5 bg-brand text-white" onClick={() => save.mutate()}><Save size={17} /> Save profile</button>
      </section>
    </div>
  );
}
