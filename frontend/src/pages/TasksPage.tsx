import { DndContext, useDraggable, useDroppable, type DragEndEvent } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Filter, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { api, fetchTasks } from '../lib/api';
import { TaskCard } from '../components/TaskCard';
import { TaskModal, type TaskPayload } from '../components/TaskModal';
import type { Priority, Status, Task } from '../types';

const statuses: Status[] = ['Todo', 'In Progress', 'Review', 'Completed'];
const priorities: Array<Priority | ''> = ['', 'Low', 'Medium', 'High', 'Urgent'];

export function TasksPage() {
  const [modalTask, setModalTask] = useState<Task | null | undefined>();
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', tag: '', sort: 'order' });
  const queryClient = useQueryClient();
  const params = useMemo(() => Object.fromEntries(Object.entries(filters).filter(([, value]) => value)), [filters]);
  const { data: tasks = [] } = useQuery({ queryKey: ['tasks', params], queryFn: () => fetchTasks(params) });
  const save = useMutation({
    mutationFn: async (payload: TaskPayload) => modalTask ? (await api.patch(`/tasks/${modalTask._id}`, payload)).data : (await api.post('/tasks', payload)).data,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); setModalTask(undefined); }
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/tasks/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] })
  });
  const move = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Status }) => api.patch(`/tasks/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] })
  });

  function onDragEnd(event: DragEndEvent) {
    const id = String(event.active.id);
    const status = event.over?.id as Status | undefined;
    if (status && statuses.includes(status)) move.mutate({ id, status });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold text-brand">Kanban board</p>
          <h1 className="text-3xl font-bold tracking-normal">Plan, ship, review, repeat.</h1>
        </div>
        <button className="button bg-brand text-white" onClick={() => setModalTask(null)}><Plus size={17} /> New task</button>
      </div>
      <div className="panel grid gap-3 rounded-lg p-3 md:grid-cols-[1fr_160px_160px_140px]">
        <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-slate-950"><Search size={16} /><input className="w-full bg-transparent text-sm outline-none" placeholder="Instant search" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /></label>
        <select className="input" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
        <select className="input" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>{priorities.map((priority) => <option key={priority} value={priority}>{priority || 'All priorities'}</option>)}</select>
        <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-slate-950"><Filter size={16} /><input className="w-full bg-transparent text-sm outline-none" placeholder="Tag" value={filters.tag} onChange={(e) => setFilters({ ...filters, tag: e.target.value })} /></label>
      </div>
      <DndContext onDragEnd={onDragEnd}>
        <div className="grid gap-4 overflow-x-auto pb-2 lg:grid-cols-4">
          {statuses.map((status) => (
            <Column key={status} id={status} tasks={tasks.filter((task) => task.status === status)} onEdit={setModalTask} onDelete={(id) => remove.mutate(id)} />
          ))}
        </div>
      </DndContext>
      {modalTask !== undefined && <TaskModal task={modalTask} onClose={() => setModalTask(undefined)} onSave={(payload) => save.mutate(payload)} />}
    </div>
  );
}

function Column({ id, tasks, onEdit, onDelete }: { id: Status; tasks: Task[]; onEdit: (task: Task) => void; onDelete: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <section ref={setNodeRef} className={`min-h-[520px] min-w-72 rounded-lg border p-3 transition ${isOver ? 'border-brand bg-blue-50 dark:bg-blue-500/10' : 'border-slate-200 bg-slate-100/70 dark:border-white/10 dark:bg-white/5'}`}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold">{id}</h2>
        <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold dark:bg-slate-950">{tasks.length}</span>
      </div>
      <div className="grid gap-3">
        {tasks.map((task) => <DraggableTask key={task._id} task={task} onEdit={onEdit} onDelete={onDelete} />)}
      </div>
    </section>
  );
}

function DraggableTask({ task, onEdit, onDelete }: { task: Task; onEdit: (task: Task) => void; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task._id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform) }} className={isDragging ? 'opacity-60' : ''} {...listeners} {...attributes}>
      <TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}
