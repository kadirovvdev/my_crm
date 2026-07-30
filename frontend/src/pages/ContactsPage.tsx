import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { contactService } from '@/services';
import type { Contact } from '@/types';
import { formatDate, getInitials, debounce } from '@/utils';
import {
  Button, Modal, Input, Select, Textarea,
  Badge, ConfirmDialog, EmptyState, Spinner
} from '@/components/common';
import '@/assets/styles/components.css';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'lead', label: 'Lead' },
  { value: 'prospect', label: 'Prospect' },
];

const SOURCE_OPTIONS = [
  { value: '', label: 'All sources' },
  { value: 'website', label: 'Website' },
  { value: 'referral', label: 'Referral' },
  { value: 'cold_call', label: 'Cold Call' },
  { value: 'email', label: 'Email Campaign' },
  { value: 'social', label: 'Social Media' },
  { value: 'event', label: 'Event' },
  { value: 'other', label: 'Other' },
];

const schema = z.object({
  first_name: z.string().min(1, 'Required'),
  last_name: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  title: z.string().optional(),
  department: z.string().optional(),
  status: z.string().default('active'),
  source: z.string().optional(),
  notes: z.string().optional(),
  address_city: z.string().optional(),
  address_country: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const STATUS_COLOR_MAP: Record<string, 'success'|'muted'|'info'|'warning'> = {
  active: 'success', inactive: 'muted', lead: 'info', prospect: 'warning',
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Contact | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const load = useCallback((p = 1, q = search, st = statusFilter) => {
    setLoading(true);
    contactService.list({ page: p, size: 20, search: q || undefined, status: st || undefined })
      .then((res) => {
        setContacts(res.items);
        setTotal(res.total);
        setPage(res.page);
        setPages(res.pages);
      })
      .finally(() => setLoading(false));
  }, [search, statusFilter]);

  useEffect(() => { load(1, search, statusFilter); }, [search, statusFilter]);

  const debouncedSearch = useCallback(debounce((v: string) => setSearch(v), 350), []);

  const openCreate = () => { setEditTarget(null); reset({}); setModalOpen(true); };
  const openEdit = (c: Contact) => {
    setEditTarget(c);
    reset({ ...c, email: c.email ?? '', phone: c.phone ?? '', title: c.title ?? '',
      department: c.department ?? '', source: c.source ?? '', notes: c.notes ?? '',
      address_city: c.address_city ?? '', address_country: c.address_country ?? '' });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editTarget) {
        await contactService.update(editTarget.id, data);
        toast.success('Contact updated');
      } else {
        await contactService.create(data);
        toast.success('Contact created');
      }
      setModalOpen(false);
      load(page);
    } catch {
      toast.error('Something went wrong');
    }
  };

  const onDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await contactService.delete(deleteTarget.id);
      toast.success('Contact deleted');
      setDeleteTarget(null);
      load(page);
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Contacts</div>
          <div className="page-sub">{total.toLocaleString()} contacts total</div>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>New Contact</Button>
      </div>

      <div className="search-row">
        <div className="search-input-wrap">
          <Search size={15} />
          <input
            className="field-input"
            placeholder="Search contacts..."
            onChange={(e) => debouncedSearch(e.target.value)}
          />
        </div>
        <select className="field-input" style={{ width: 160 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner /></div>
        ) : contacts.length === 0 ? (
          <EmptyState title="No contacts found" description="Create your first contact to get started." action={<Button icon={<Plus size={16}/>} onClick={openCreate}>New Contact</Button>} />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Phone</th><th>Company</th>
                <th>Status</th><th>Created</th><th style={{ width: 80 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar-sm">{getInitials(`${c.first_name} ${c.last_name}`)}</div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{c.first_name} {c.last_name}</div>
                        {c.title && <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{c.title}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{c.email ?? '—'}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{c.phone ?? '—'}</td>
                  <td>{c.company?.name ?? '—'}</td>
                  <td><Badge label={c.status} color={STATUS_COLOR_MAP[c.status] ?? 'muted'} /></td>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{formatDate(c.created_at)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)} title="Edit"><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(c)} title="Delete" style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {pages > 1 && (
          <div className="pagination">
            <span>Page {page} of {pages} · {total} contacts</span>
            <div className="pagination-controls">
              <button className="pagination-btn" disabled={page <= 1} onClick={() => load(page - 1)}>Prev</button>
              <button className="pagination-btn" disabled={page >= pages} onClick={() => load(page + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Contact' : 'New Contact'} size="md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <Input label="First Name *" placeholder="Jane" error={errors.first_name?.message} {...register('first_name')} />
            <Input label="Last Name *" placeholder="Smith" error={errors.last_name?.message} {...register('last_name')} />
            <Input label="Email" type="email" placeholder="jane@company.com" error={errors.email?.message} {...register('email')} />
            <Input label="Phone" placeholder="+1 555 000 0000" {...register('phone')} />
            <Input label="Job Title" placeholder="Sales Director" {...register('title')} />
            <Input label="Department" placeholder="Sales" {...register('department')} />
            <Select label="Status" options={STATUS_OPTIONS} {...register('status')} />
            <Select label="Source" options={SOURCE_OPTIONS} {...register('source')} />
            <Input label="City" placeholder="New York" {...register('address_city')} />
            <Input label="Country" placeholder="United States" {...register('address_country')} />
          </div>
          <Textarea label="Notes" placeholder="Any notes about this contact..." {...register('notes')} />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{editTarget ? 'Save Changes' : 'Create Contact'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Contact"
        message={`Are you sure you want to delete ${deleteTarget?.first_name} ${deleteTarget?.last_name}? This cannot be undone.`}
        onConfirm={onDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
