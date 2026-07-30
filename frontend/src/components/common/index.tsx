import React from 'react';
import { Loader2, X } from 'lucide-react';

/* ── Button ──────────────────────────────────────────────────────────────── */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  variant = 'primary', size = 'md', loading, icon, children, className = '', disabled, ...props
}: ButtonProps) {
  const base = 'btn';
  return (
    <button
      className={`${base} btn-${variant} btn-${size} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={15} className="spin" /> : icon}
      {children}
    </button>
  );
}

/* ── Badge ───────────────────────────────────────────────────────────────── */
interface BadgeProps { label: string; color?: 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'primary'; }
export function Badge({ label, color = 'muted' }: BadgeProps) {
  return <span className={`badge badge-${color}`}>{label}</span>;
}

/* ── Modal ───────────────────────────────────────────────────────────────── */
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}
export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal modal-${size}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/* ── Input ───────────────────────────────────────────────────────────────── */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <input ref={ref} className={`field-input ${error ? 'field-input-error' : ''} ${className}`} {...props} />
      {error && <span className="field-error">{error}</span>}
    </div>
  )
);
Input.displayName = 'Input';

/* ── Select ──────────────────────────────────────────────────────────────── */
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, className = '', ...props }, ref) => (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <select ref={ref} className={`field-input ${error ? 'field-input-error' : ''} ${className}`} {...props}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <span className="field-error">{error}</span>}
    </div>
  )
);
Select.displayName = 'Select';

/* ── Textarea ────────────────────────────────────────────────────────────── */
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = '', ...props }, ref) => (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <textarea ref={ref} className={`field-input ${error ? 'field-input-error' : ''} ${className}`} rows={3} {...props} />
      {error && <span className="field-error">{error}</span>}
    </div>
  )
);
Textarea.displayName = 'Textarea';

/* ── Card ────────────────────────────────────────────────────────────────── */
export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

/* ── Spinner ─────────────────────────────────────────────────────────────── */
export function Spinner({ size = 24 }: { size?: number }) {
  return <Loader2 size={size} className="spin" style={{ color: 'var(--color-primary)' }} />;
}

/* ── Empty State ─────────────────────────────────────────────────────────── */
export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">📭</div>
      <h3 className="empty-title">{title}</h3>
      {description && <p className="empty-desc">{description}</p>}
      {action}
    </div>
  );
}

/* ── Confirm Dialog ──────────────────────────────────────────────────────── */
interface ConfirmProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}
export function ConfirmDialog({ open, title, message, onConfirm, onCancel, loading }: ConfirmProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm">
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24, lineHeight: 1.6 }}>{message}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>Delete</Button>
      </div>
    </Modal>
  );
}
