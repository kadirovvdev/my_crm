import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Pencil, Trash2, TrendingUp } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { dealService } from '@/services';
import type { Deal, PipelineStage } from '@/types';
import { formatDate, formatCurrency, debounce } from '@/utils';
import { Button, Modal, Input, Select, Textarea, Badge, ConfirmDialog, EmptyState, Spinner } from '@/components/common';
import '@/assets/styles/components.css';

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
];

const schema = z.object({
  title: z.string().min(1, 'Required'),
  value: z.coerce.number().min(0).default(0),
  currency: z.string().default('USD'),
  probability: z.coerce.number().min(0).max(100).default(0),
  status: z.string().default('open'),
  priority: z.string().default('medium'),
  stage_id: z.coerce.number().optional(),
  expected_close_date: z.string().optional(),
  description: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const STATUS_COLOR: Record<string, 'info'|'success'|'danger'> = {
  open: 'info', won: 'success', lost: 'danger',
};
const PRIORITY_COLOR: Record<string, 'muted'|'warning'|'danger'> = {
  low: 'muted', medium: 'warning', high: 'danger',
};

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Deal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Deal | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const load = useCallback((p = 1, q = search, st = statusFilter) => {
    setLoading(true);
    dealService.list({ page: p, size: 20, search: q || undefined, status: st || undefined })
      .then((res) => { setDeals(res.items); setTotal(res.total); setPage(res.page); setPages(res.pages); })
      .finally(() => setLoading(false));
  }, [search, statusFilter]);

  useEffect(() => {
    dealService.getStages().then(setStages);
    load(1, search, statusFilter);
  }, [search, statusFilter]);

  const debouncedSearch = useCallback(debounce((v: string) => setSearch(v), 350), []);

  const openCreate = () => { setEditTarget(null); reset({ status: 'open', priority: 'medium', value: 0, probability: 0 }); setModalOpen(true); };
  const openEdit = (d: Deal) => {
    setEditTarget(d);
    reset({ ...d, stage_id: d.stage_id ?? undefined, expected_close_date: d.expected_close_date?.slice(0,10) ?? '' });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editTarget) { await dealService.update(editTarget.id, data); toast.success('Deal updated'); }
      else { await dealService.create(data); toast.success('Deal created'); }
      setModalOpen(false); load(page);
    } catch { toast.error('Something went wrong'); }
  };

  const onDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await dealService.delete(deleteTarget.id); toast.success('Deal deleted'); setDeleteTarget(null); load(page); }
    catch { toast.error('Delete failed'); }
    finally { setDeleting(false); }
  };

  const stageOptions = [{ value: '', label: 'No stage' }, ...stages.map((s) => ({ value: String(s.id), label: s.name }))];

  const totalValue = deals.reduce((acc, d) => acc + d.value, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Deals</div>
          <div className="page-sub">{total} deals · {formatCurrency(totalValue)} shown</div>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>New Deal</Button>
      </div>

      <div className="search-row">
        <div className="search-input-wrap">
          <Search size={15} />
          <input className="field-input" placeholder="Search deals..." onChange={(e) => debouncedSearch(e.target.value)} />
        </div>
        <select className="field-input" style={{ width: 150 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner /></div>
        ) : deals.length === 0 ? (
          <EmptyState title="No deals found" description="Create your first deal." action={<Button icon={<Plus size={16}/>} onClick={openCreate}>New Deal</Button>} />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Deal</th><th>Value</th><th>Stage</th><th>Priority</th>
                <th>Status</th><th>Close Date</th><th>Contact</th><th style={{ width: 80 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deals.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar-sm" style={{ background: '#fef3c7', color: '#92400e', borderRadius: 8 }}>
                        <TrendingUp size={14} />
                      </div>
                      <div style={{ fontWeight: 500 }}>{d.title}</div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{formatCurrency(d.value, d.currency)}</td>
                  <td>
                    {d.stage ? (
                      <span style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:13 }}>
                        <span style={{ width:8, height:8, borderRadius:'50%', background: d.stage.color, display:'inline-block' }} />
                        {d.stage.name}
                      </span>
                    ) : '—'}
                  </td>
                  <td><Badge label={d.priority} color={PRIORITY_COLOR[d.priority] ?? 'muted'} /></td>
                  <td><Badge label={d.status} color={STATUS_COLOR[d.status] ?? 'muted'} /></td>
                  <td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{d.expected_close_date ? formatDate(d.expected_close_date) : '—'}</td>
                  <td style={{ fontSize: 13 }}>{d.contact ? `${d.contact.first_name} ${d.contact.last_name}` : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(d)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(d)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {pages > 1 && (
          <div className="pagination">
            <span>Page {page} of {pages} · {total} deals</span>
            <div className="pagination-controls">
              <button className="pagination-btn" disabled={page <= 1} onClick={() => load(page - 1)}>Prev</button>
              <button className="pagination-btn" disabled={page >= pages} onClick={() => load(page + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Deal' : 'New Deal'} size="md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <Input label="Deal Title *" placeholder="Enterprise license Q3" error={errors.title?.message} {...register('title')} />
            </div>
            <Input label="Value ($)" type="number" placeholder="10000" {...register('value')} />
            <Input label="Probability (%)" type="number" min={0} max={100} placeholder="75" {...register('probability')} />
            <Select label="Stage" options={stageOptions} {...register('stage_id')} />
            <Select label="Priority" options={PRIORITY_OPTIONS} {...register('priority')} />
            <Select label="Status" options={STATUS_OPTIONS} {...register('status')} />
            <Input label="Expected Close Date" type="date" {...register('expected_close_date')} />
          </div>
          <Textarea label="Description" placeholder="Deal notes and context..." {...register('description')} />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{editTarget ? 'Save Changes' : 'Create Deal'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget} title="Delete Deal"
        message={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
        onConfirm={onDelete} onCancel={() => setDeleteTarget(null)} loading={deleting}
      />
    </div>
  );
}
