import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Pencil, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { taskService } from '@/services';
import type { Task } from '@/types';
import { formatDate, debounce } from '@/utils';
import { Button, Modal, Input, Select, Textarea, Badge, ConfirmDialog, EmptyState, Spinner } from '@/components/common';
import '@/assets/styles/components.css';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const TYPE_OPTIONS = [
  { value: 'task', label: 'Task' },
  { value: 'call', label: 'Call' },
  { value: 'email', label: 'Email' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'follow_up', label: 'Follow Up' },
];

const schema = z.object({
  title: z.string().min(1, 'Required'),
  description: z.string().optional(),
  status: z.string().default('pending'),
  priority: z.string().default('medium'),
  type: z.string().default('task'),
  due_date: z.string().optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const STATUS_COLOR: Record<string, 'warning'|'info'|'success'|'muted'> = {
  pending: 'warning', in_progress: 'info', completed: 'success', cancelled: 'muted',
};
const PRIORITY_COLOR: Record<string, 'muted'|'warning'|'danger'|'danger'> = {
  low: 'muted', medium: 'warning', high: 'danger', urgent: 'danger',
};
const TYPE_EMOJI: Record<string, string> = {
  task: '📋', call: '📞', email: '✉️', meeting: '🤝', follow_up: '🔔',
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const load = useCallback((p = 1, q = search, st = statusFilter, pr = priorityFilter) => {
    setLoading(true);
    taskService.list({ page: p, size: 20, search: q || undefined, status: st || undefined, priority: pr || undefined })
      .then((res) => { setTasks(res.items); setTotal(res.total); setPage(res.page); setPages(res.pages); })
      .finally(() => setLoading(false));
  }, [search, statusFilter, priorityFilter]);

  useEffect(() => { load(1, search, statusFilter, priorityFilter); }, [search, statusFilter, priorityFilter]);

  const debouncedSearch = useCallback(debounce((v: string) => setSearch(v), 350), []);

  const openCreate = () => { setEditTarget(null); reset({ status: 'pending', priority: 'medium', type: 'task' }); setModalOpen(true); };
  const openEdit = (t: Task) => {
    setEditTarget(t);
    reset({ ...t, due_date: t.due_date ? t.due_date.slice(0, 16) : '', description: t.description ?? '', notes: t.notes ?? '' });
    setModalOpen(true);
  };

  const toggleComplete = async (t: Task) => {
    const newStatus = t.status === 'completed' ? 'pending' : 'completed';
    try {
      await taskService.update(t.id, { status: newStatus });
      toast.success(newStatus === 'completed' ? 'Task completed!' : 'Task reopened');
      load(page);
    } catch { toast.error('Update failed'); }
  };

  const onSubmit = async (data: FormData) => {
    try {
      const payload = { ...data, due_date: data.due_date ? new Date(data.due_date).toISOString() : undefined };
      if (editTarget) { await taskService.update(editTarget.id, payload); toast.success('Task updated'); }
      else { await taskService.create(payload); toast.success('Task created'); }
      setModalOpen(false); load(page);
    } catch { toast.error('Something went wrong'); }
  };

  const onDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await taskService.delete(deleteTarget.id); toast.success('Task deleted'); setDeleteTarget(null); load(page); }
    catch { toast.error('Delete failed'); }
    finally { setDeleting(false); }
  };

  const isOverdue = (t: Task) => t.due_date && t.status !== 'completed' && new Date(t.due_date) < new Date();

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Tasks</div>
          <div className="page-sub">{total} tasks total</div>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>New Task</Button>
      </div>

      <div className="search-row">
        <div className="search-input-wrap">
          <Search size={15} />
          <input className="field-input" placeholder="Search tasks..." onChange={(e) => debouncedSearch(e.target.value)} />
        </div>
        <select className="field-input" style={{ width: 150 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select className="field-input" style={{ width: 140 }} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner /></div>
        ) : tasks.length === 0 ? (
          <EmptyState title="No tasks found" description="Create your first task." action={<Button icon={<Plus size={16}/>} onClick={openCreate}>New Task</Button>} />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 40 }}></th>
                <th>Task</th><th>Type</th><th>Priority</th>
                <th>Status</th><th>Due Date</th><th>Assignee</th><th style={{ width: 80 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} style={{ opacity: t.status === 'completed' ? 0.6 : 1 }}>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleComplete(t)} style={{ padding: 4 }}>
                      {t.status === 'completed'
                        ? <CheckCircle2 size={18} style={{ color: 'var(--color-success)' }} />
                        : <Circle size={18} style={{ color: 'var(--color-text-muted)' }} />}
                    </button>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500, textDecoration: t.status === 'completed' ? 'line-through' : 'none' }}>{t.title}</div>
                    {t.contact && <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{t.contact.first_name} {t.contact.last_name}</div>}
                  </td>
                  <td><span style={{ fontSize: 16 }}>{TYPE_EMOJI[t.type]}</span> <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{t.type.replace('_',' ')}</span></td>
                  <td><Badge label={t.priority} color={PRIORITY_COLOR[t.priority] ?? 'muted'} /></td>
                  <td><Badge label={t.status.replace('_',' ')} color={STATUS_COLOR[t.status] ?? 'muted'} /></td>
                  <td style={{ fontSize: 13, color: isOverdue(t) ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                    {t.due_date ? formatDate(t.due_date) : '—'}
                    {isOverdue(t) && <span style={{ marginLeft: 4, fontWeight: 600 }}>OVERDUE</span>}
                  </td>
                  <td style={{ fontSize: 13 }}>{t.assignee?.full_name ?? '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(t)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(t)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {pages > 1 && (
          <div className="pagination">
            <span>Page {page} of {pages} · {total} tasks</span>
            <div className="pagination-controls">
              <button className="pagination-btn" disabled={page <= 1} onClick={() => load(page - 1)}>Prev</button>
              <button className="pagination-btn" disabled={page >= pages} onClick={() => load(page + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Task' : 'New Task'} size="md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <Input label="Title *" placeholder="Follow up with client" error={errors.title?.message} {...register('title')} />
            </div>
            <Select label="Type" options={TYPE_OPTIONS} {...register('type')} />
            <Select label="Priority" options={PRIORITY_OPTIONS} {...register('priority')} />
            <Select label="Status" options={STATUS_OPTIONS} {...register('status')} />
            <Input label="Due Date & Time" type="datetime-local" {...register('due_date')} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <Textarea label="Description" placeholder="Task details..." {...register('description')} />
          </div>
          <Textarea label="Notes" placeholder="Additional notes..." {...register('notes')} />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{editTarget ? 'Save Changes' : 'Create Task'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget} title="Delete Task"
        message={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
        onConfirm={onDelete} onCancel={() => setDeleteTarget(null)} loading={deleting}
      />
    </div>
  );
}
