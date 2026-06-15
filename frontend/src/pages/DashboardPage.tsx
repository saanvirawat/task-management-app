import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Clock3, ListChecks, TrendingUp } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../lib/api';
import { MetricCard } from '../components/MetricCard';
import type { Activity } from '../types';

type Dashboard = {
  metrics: { total: number; completed: number; pending: number; overdue: number; productivity: number };
  byStatus: Array<{ name: string; value: number }>;
  byPriority: Array<{ name: string; value: number }>;
  weekly: Array<{ label: string; completed: number; created: number }>;
  activities: Activity[];
};

const colors = ['#2563eb', '#0f9f7a', '#efb33d', '#ef5b5b'];

export function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: async () => (await api.get<Dashboard>('/dashboard')).data });
  if (isLoading || !data) return <div className="grid gap-4 md:grid-cols-4">{Array.from({ length: 8 }).map((_, index) => <div key={index} className="h-32 animate-pulse rounded-lg bg-slate-200 dark:bg-white/10" />)}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-brand">Dashboard</p>
          <h1 className="text-3xl font-bold tracking-normal">Everything moving, all in one view.</h1>
        </div>
        <div className="rounded-lg bg-mint/10 px-4 py-2 text-sm font-semibold text-mint">{data.metrics.productivity}% productivity</div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total tasks" value={data.metrics.total} icon={ListChecks} tone="bg-blue-100 text-blue-700" />
        <MetricCard label="Completed" value={data.metrics.completed} icon={CheckCircle2} tone="bg-emerald-100 text-emerald-700" />
        <MetricCard label="Pending" value={data.metrics.pending} icon={Clock3} tone="bg-amber-100 text-amber-700" />
        <MetricCard label="Overdue" value={data.metrics.overdue} icon={AlertTriangle} tone="bg-red-100 text-red-700" />
        <MetricCard label="Productivity" value={`${data.metrics.productivity}%`} icon={TrendingUp} tone="bg-slate-100 text-slate-700" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <section className="panel rounded-lg p-5">
          <h2 className="font-bold">Weekly progress</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <AreaChart data={data.weekly}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis dataKey="label" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area dataKey="created" stroke="#2563eb" fill="#2563eb33" />
                <Area dataKey="completed" stroke="#0f9f7a" fill="#0f9f7a33" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel rounded-lg p-5">
          <h2 className="font-bold">Status breakdown</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data.byStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={92}>
                  {data.byStatus.map((_, index) => <Cell key={index} fill={colors[index]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="panel rounded-lg p-5">
          <h2 className="font-bold">Priority distribution</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <BarChart data={data.byPriority}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel rounded-lg p-5">
          <h2 className="font-bold">Activity timeline</h2>
          <div className="mt-4 space-y-4">
            {data.activities.map((activity) => (
              <div key={activity._id} className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-brand" />
                <div>
                  <p className="text-sm font-semibold">{activity.action}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{activity.message}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
