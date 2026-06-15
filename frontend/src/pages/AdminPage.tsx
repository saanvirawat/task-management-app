import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, Trash2, UserCog } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../stores/auth';
import type { Task, User } from '../types';

export function AdminPage() {
  const me = useAuth((state) => state.user);
  const queryClient = useQueryClient();
  const { data: users = [] } = useQuery({ queryKey: ['users'], queryFn: async () => (await api.get<{ users: User[] }>('/users')).data.users, enabled: me?.role === 'admin' });
  const { data: tasks = [] } = useQuery({ queryKey: ['admin-tasks'], queryFn: async () => (await api.get<{ tasks: Task[] }>('/tasks')).data.tasks, enabled: me?.role === 'admin' });
  const updateUser = useMutation({
    mutationFn: ({ id, role }: { id: string; role: User['role'] }) => api.patch(`/users/${id}`, { role }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
  });
  const deleteUser = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
  });

  if (me?.role !== 'admin') {
    return <div className="panel rounded-lg p-8"><h1 className="text-2xl font-bold">Admin access required</h1><p className="mt-2 text-slate-500">This workspace area is reserved for administrators.</p></div>;
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-brand">Administration</p>
        <h1 className="text-3xl font-bold tracking-normal">Users, roles, and task oversight.</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="panel rounded-lg p-5"><UserCog className="text-brand" /><p className="mt-3 text-3xl font-bold">{users.length}</p><p className="text-sm text-slate-500">Total users</p></div>
        <div className="panel rounded-lg p-5"><ShieldCheck className="text-mint" /><p className="mt-3 text-3xl font-bold">{users.filter((user) => user.role === 'admin').length}</p><p className="text-sm text-slate-500">Admins</p></div>
        <div className="panel rounded-lg p-5"><Trash2 className="text-coral" /><p className="mt-3 text-3xl font-bold">{tasks.length}</p><p className="text-sm text-slate-500">Workspace tasks</p></div>
      </div>
      <section className="panel overflow-hidden rounded-lg">
        <div className="border-b border-slate-200 p-4 dark:border-white/10"><h2 className="font-bold">Manage users</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-white/5">
              <tr><th className="p-4">Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-t border-slate-100 dark:border-white/10">
                  <td className="p-4 font-semibold">{user.name}</td>
                  <td>{user.email}</td>
                  <td><select className="input max-w-32" value={user.role} onChange={(e) => updateUser.mutate({ id: user._id, role: e.target.value as User['role'] })}><option value="user">User</option><option value="admin">Admin</option></select></td>
                  <td><button className="button bg-red-50 text-coral dark:bg-red-500/10" onClick={() => deleteUser.mutate(user._id)}><Trash2 size={16} /> Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
