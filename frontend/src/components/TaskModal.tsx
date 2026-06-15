import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Priority, Status, Task } from '../types';

const statuses: Status[] = ['Todo', 'In Progress', 'Review', 'Completed'];
const priorities: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];

export type TaskPayload = {
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate?: string;
  category: string;
  tags: string[];
};

export function TaskModal({ task, onClose, onSave }: { task?: Task | null; onClose: () => void; onSave: (payload: TaskPayload) => void }) {
  const [form, setForm] = useState<TaskPayload>({
    title: '',
    description: '',
    status: 'Todo',
    priority: 'Medium',
    category: 'Product',
    tags: []
  });

  useEffect(() => {
    if (task) setForm({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate?.slice(0, 10),
      category: task.category,
      tags: task.tags ?? []
    });
  }, [task]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <motion.form initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onSubmit={(event) => { event.preventDefault(); onSave(form); }} className="panel w-full max-w-xl rounded-lg p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{task ? 'Edit task' : 'Create task'}</h2>
          <button type="button" onClick={onClose} aria-label="Close modal"><X size={20} /></button>
        </div>
        <div className="mt-5 grid gap-3">
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <textarea className="min-h-28 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-950" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>{statuses.map((value) => <option key={value}>{value}</option>)}</select>
            <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>{priorities.map((value) => <option key={value}>{value}</option>)}</select>
            <input className="input" type="date" value={form.dueDate ?? ''} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            <input className="input" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
          <input className="input" placeholder="Tags separated by comma" value={form.tags.join(', ')} onChange={(e) => setForm({ ...form, tags: e.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) })} />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="button bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white">Cancel</button>
          <button className="button bg-brand text-white">{task ? 'Save changes' : 'Create task'}</button>
        </div>
      </motion.form>
    </div>
  );
}
