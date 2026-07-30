import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Pencil, Trash2, Globe } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { companyService } from '@/services';
import type { Company } from '@/types';
import { formatDate, formatCurrency, getInitials, debounce } from '@/utils';
import { Button, Modal, Input, Select, Textarea, Badge, ConfirmDialog, EmptyState, Spinner } from '@/components/common';
import '@/assets/styles/components.css';

const INDUSTRY_OPTIONS = [
  { value: '', label: 'Select industry' },
  { value: 'Technology', label: 'Technology' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Education', label: 'Education' },
  { value: 'Real Estate', label: 'Real Estate' },
  { value: 'Consulting', label: 'Consulting' },
  { value: 'Media', label: 'Media' },
  { value: 'Other', label: 'Other' },
];

const SIZE_OPTIONS = [
  { value: '', label: 'Select size' },
  { value: '1-10', label: '1–10 employees' },
  { value: '11-50', label: '11–50 employees' },
  { value: '51-200', label: '51–200 employees' },
  { value: '201-500', label: '201–500 employees' },
  { value: '500+', label: '500+ employees' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'prospect', label: 'Prospect' },
];

const schema = z.object({
  name: z.string().min(1, 'Required'),
  industry: z.string().optional(),
  size: z.string().optional(),
  website: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  description: z.string().optional(),
  address_city: z.string().optional(),
  address_country: z.string().optional(),
  status: z.string().default('active'),
  annual_revenue: z.coerce.number().optional(),
});
type FormData = z.infer<typeof schema>;

const STATUS_COLOR: Record<string, 'success'|'muted'|'warning'> = {
  active: 'success', inactive: 'muted', prospect: 'warning',
};

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Company | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const load = useCallback((p = 1, q = search, ind = industryFilter) => {
    setLoading(true);
    companyService.list({ page: p, size: 20, search: q || undefined, industry: ind || undefined })
      .then((res) => { setCompanies(res.items); setTotal(res.total); setPage(res.page); setPages(res.pages); })
      .finally(() => setLoading(false));
  }, [search, industryFilter]);

  useEffect(() => { load(1, search, industryFilter); }, [search, industryFilter]);

  const debouncedSearch = useCallback(debounce((v: string) => setSearch(v), 350), []);

  const openCreate = () => { setEditTarget(null); reset({}); setModalOpen(true); };
  const openEdit = (c: Company) => {
    setEditTarget(c);
    reset({ ...c, email: c.email ?? '', phone: c.phone ?? '', website: c.website ?? '',
      industry: c.industry ?? '', size: c.size ?? '', description: c.description ?? '',
      address_city: c.address_city ?? '', address_country: c.address_country ?? '',
      annual_revenue: c.annual_revenue ?? undefined });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editTarget) { await companyService.update(editTarget.id, data); toast.success('Company updated'); }
      else { await companyService.create(data); toast.success('Company created'); }
      setModalOpen(false); load(page);
    } catch { toast.error('Something went wrong'); }
  };

  const onDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await companyService.delete(deleteTarget.id); toast.success('Company deleted'); setDeleteTarget(null); load(page); }
    catch { toast.error('Delete failed'); }
    finally { setDeleting(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Companies</div>
          <div className="page-sub">{total.toLocaleString()} companies total</div>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>New Company</Button>
      </div>

      <div className="search-row">
        <div className="search-input-wrap">
          <Search size={15} />
          <input className="field-input" placeholder="Search companies..." onChange={(e) => debouncedSearch(e.target.value)} />
        </div>
        <select className="field-input" style={{ width: 180 }} value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)}>
          <option value="">All industries</option>
          {INDUSTRY_OPTIONS.filter(o => o.value).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner /></div>
        ) : companies.length === 0 ? (
          <EmptyState title="No companies found" description="Add your first company." action={<Button icon={<Plus size={16}/>} onClick={openCreate}>New Company</Button>} />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Company</th><th>Industry</th><th>Size</th><th>Website</th>
                <th>Status</th><th>Created</th><th style={{ width: 80 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar-sm" style={{ background: '#e0f2fe', color: '#0369a1', borderRadius: 8 }}>
                        {getInitials(c.name)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{c.name}</div>
                        {c.email && <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{c.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td>{c.industry ?? '—'}</td>
                  <td>{c.size ?? '—'}</td>
                  <td>
                    {c.website ? (
                      <a href={c.website} target="_blank" rel="noopener noreferrer" style={{ display:'flex', alignItems:'center', gap:4, fontSize:13, color:'var(--color-primary)' }}>
                        <Globe size={12} />Website
                      </a>
                    ) : '—'}
                  </td>
                  <td><Badge label={c.status} color={STATUS_COLOR[c.status] ?? 'muted'} /></td>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{formatDate(c.created_at)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(c)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {pages > 1 && (
          <div className="pagination">
            <span>Page {page} of {pages} · {total} companies</span>
            <div className="pagination-controls">
              <button className="pagination-btn" disabled={page <= 1} onClick={() => load(page - 1)}>Prev</button>
              <button className="pagination-btn" disabled={page >= pages} onClick={() => load(page + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Company' : 'New Company'} size="md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <Input label="Company Name *" placeholder="Acme Corp" error={errors.name?.message} {...register('name')} />
            </div>
            <Select label="Industry" options={INDUSTRY_OPTIONS} {...register('industry')} />
            <Select label="Company Size" options={SIZE_OPTIONS} {...register('size')} />
            <Input label="Website" placeholder="https://example.com" {...register('website')} />
            <Input label="Email" type="email" placeholder="info@company.com" {...register('email')} />
            <Input label="Phone" placeholder="+1 555 000 0000" {...register('phone')} />
            <Input label="Annual Revenue ($)" type="number" placeholder="1000000" {...register('annual_revenue')} />
            <Input label="City" placeholder="San Francisco" {...register('address_city')} />
            <Input label="Country" placeholder="United States" {...register('address_country')} />
            <Select label="Status" options={STATUS_OPTIONS} {...register('status')} />
          </div>
          <Textarea label="Description" placeholder="What does this company do?" {...register('description')} />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{editTarget ? 'Save Changes' : 'Create Company'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget} title="Delete Company"
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={onDelete} onCancel={() => setDeleteTarget(null)} loading={deleting}
      />
    </div>
  );
}
