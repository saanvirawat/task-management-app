import { motion } from 'framer-motion';
import { Calendar, GripVertical } from 'lucide-react';
import type { Task } from '../types';

const priority = {
  Low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  Medium: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  High: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  Urgent: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300'
};

export function TaskCard({ task, onEdit, onDelete }: { task: Task; onEdit: (task: Task) => void; onDelete: (id: string) => void }) {
  return (
    <motion.article layout whileHover={{ y: -2 }} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-950">
      <div className="flex items-start justify-between gap-3">
        <button className="mt-1 text-slate-300" aria-label="Drag task"><GripVertical size={16} /></button>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">{task.title}</h3>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{task.description || 'No description added yet.'}</p>
        </div>
        <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${priority[task.priority]}`}>{task.priority}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-1">
        {task.tags?.slice(0, 3).map((tag) => <span key={tag} className="rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-600 dark:bg-white/10 dark:text-slate-300">{tag}</span>)}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-white/10">
        <span className="flex items-center gap-1"><Calendar size={14} /> {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</span>
        <div className="flex gap-2">
          <button onClick={() => onEdit(task)} className="font-semibold text-brand">Edit</button>
          <button onClick={() => onDelete(task._id)} className="font-semibold text-coral">Delete</button>
        </div>
      </div>
    </motion.article>
  );
}
