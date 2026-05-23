import { useState } from 'react';

/* ── Button ─────────────────────────────── */
export function Button({ children, variant = 'primary', size = 'md', loading, icon, ...props }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    fontFamily: 'inherit', fontWeight: 500, borderRadius: 'var(--radius-md)',
    cursor: props.disabled || loading ? 'not-allowed' : 'pointer',
    opacity: props.disabled || loading ? 0.6 : 1,
    transition: 'background .15s, opacity .15s',
    border: '1px solid transparent',
    whiteSpace: 'nowrap',
  };
  const sizes = {
    sm: { padding: '5px 12px', fontSize: '13px' },
    md: { padding: '8px 16px', fontSize: '14px' },
    lg: { padding: '11px 22px', fontSize: '15px' },
  };
  const variants = {
    primary: { background: 'var(--clr-brand)', color: '#fff', borderColor: 'var(--clr-brand)' },
    secondary: { background: 'var(--clr-surface2)', color: 'var(--clr-text)', borderColor: 'var(--clr-border)' },
    danger: { background: 'var(--clr-danger-bg)', color: 'var(--clr-danger)', borderColor: 'var(--clr-danger)' },
    ghost: { background: 'transparent', color: 'var(--clr-text-2)', borderColor: 'var(--clr-border)' },
  };
  return (
    <button style={{ ...base, ...sizes[size], ...variants[variant] }} {...props}>
      {loading ? <Spinner size={14} /> : icon}
      {children}
    </button>
  );
}

/* ── Spinner ─────────────────────────────── */
export function Spinner({ size = 20, color = 'var(--clr-brand)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.8s linear infinite' }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="3" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ── Input ─────────────────────────────── */
export function Input({ label, error, icon, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--clr-text-2)' }}>{label}</label>}
      <div style={{ position: 'relative' }}>
        {icon && (
          <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-3)', fontSize: '16px' }}>
            {icon}
          </span>
        )}
        <input
          style={{
            width: '100%', padding: icon ? '8px 12px 8px 34px' : '8px 12px',
            border: `1px solid ${error ? 'var(--clr-danger)' : 'var(--clr-border)'}`,
            borderRadius: 'var(--radius-md)', background: 'var(--clr-surface)',
            color: 'var(--clr-text)', outline: 'none', transition: 'border-color .15s',
          }}
          {...props}
        />
      </div>
      {error && <span style={{ fontSize: '12px', color: 'var(--clr-danger)' }}>{error}</span>}
    </div>
  );
}

/* ── Select ─────────────────────────────── */
export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--clr-text-2)' }}>{label}</label>}
      <select
        style={{
          width: '100%', padding: '8px 12px',
          border: `1px solid ${error ? 'var(--clr-danger)' : 'var(--clr-border)'}`,
          borderRadius: 'var(--radius-md)', background: 'var(--clr-surface)',
          color: 'var(--clr-text)', outline: 'none',
        }}
        {...props}
      >
        {children}
      </select>
      {error && <span style={{ fontSize: '12px', color: 'var(--clr-danger)' }}>{error}</span>}
    </div>
  );
}

/* ── Textarea ─────────────────────────────── */
export function Textarea({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--clr-text-2)' }}>{label}</label>}
      <textarea
        style={{
          width: '100%', padding: '8px 12px', minHeight: '80px',
          border: `1px solid ${error ? 'var(--clr-danger)' : 'var(--clr-border)'}`,
          borderRadius: 'var(--radius-md)', background: 'var(--clr-surface)',
          color: 'var(--clr-text)', outline: 'none', resize: 'vertical',
        }}
        {...props}
      />
      {error && <span style={{ fontSize: '12px', color: 'var(--clr-danger)' }}>{error}</span>}
    </div>
  );
}

/* ── Card ─────────────────────────────── */
export function Card({ children, style, ...props }) {
  return (
    <div style={{
      background: 'var(--clr-surface)', border: '1px solid var(--clr-border)',
      borderRadius: 'var(--radius-lg)', ...style,
    }} {...props}>
      {children}
    </div>
  );
}

/* ── Badge ─────────────────────────────── */
const BADGE_COLORS = {
  green: { bg: 'var(--clr-brand-light)', color: 'var(--clr-brand-text)' },
  red: { bg: 'var(--clr-danger-bg)', color: 'var(--clr-danger)' },
  amber: { bg: 'var(--clr-warn-bg)', color: 'var(--clr-warn)' },
  blue: { bg: 'var(--clr-info-bg)', color: 'var(--clr-info)' },
  gray: { bg: 'var(--clr-surface2)', color: 'var(--clr-text-2)' },
};
export function Badge({ children, color = 'gray' }) {
  const c = BADGE_COLORS[color] || BADGE_COLORS.gray;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '2px 8px',
      borderRadius: '99px', fontSize: '12px', fontWeight: 500,
      background: c.bg, color: c.color,
    }}>
      {children}
    </span>
  );
}

/* ── Modal ─────────────────────────────── */
export function Modal({ open, onClose, title, children, width = 480 }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        padding: '16px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--clr-surface)', borderRadius: 'var(--radius-lg)',
          width: '100%', maxWidth: width, maxHeight: '90vh', overflow: 'auto',
          border: '1px solid var(--clr-border)',
        }}
      >
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid var(--clr-border)',
        }}>
          <span style={{ fontWeight: 600, fontSize: '15px' }}>{title}</span>
          <button onClick={onClose} style={{ color: 'var(--clr-text-3)', fontSize: '20px', lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: '20px' }}>{children}</div>
      </div>
    </div>
  );
}

/* ── Toast ─────────────────────────────── */
let _setToast = () => {};
export function useToast() {
  return {
    success: (msg) => _setToast({ msg, type: 'success' }),
    error: (msg) => _setToast({ msg, type: 'error' }),
    info: (msg) => _setToast({ msg, type: 'info' }),
  };
}

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  _setToast = (t) => {
    setToast(t);
    setTimeout(() => setToast(null), 3500);
  };
  const colors = {
    success: { bg: 'var(--clr-brand)', color: '#fff' },
    error: { bg: 'var(--clr-danger)', color: '#fff' },
    info: { bg: 'var(--clr-info)', color: '#fff' },
  };
  return (
    <>
      {children}
      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 2000,
          padding: '12px 20px', borderRadius: 'var(--radius-md)',
          background: colors[toast.type]?.bg || '#333', color: colors[toast.type]?.color || '#fff',
          fontWeight: 500, fontSize: '14px', boxShadow: 'var(--shadow-md)',
          animation: 'toastIn .2s ease',
        }}>
          <style>{`@keyframes toastIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
          {toast.msg}
        </div>
      )}
    </>
  );
}

/* ── Empty state ─────────────────────────────── */
export function Empty({ icon = '📭', title = 'Sin resultados', subtitle }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--clr-text-3)' }}>
      <div style={{ fontSize: '36px', marginBottom: '12px' }}>{icon}</div>
      <div style={{ fontWeight: 500, color: 'var(--clr-text-2)', marginBottom: '6px' }}>{title}</div>
      {subtitle && <div style={{ fontSize: '13px' }}>{subtitle}</div>}
    </div>
  );
}

/* ── Page header ─────────────────────────────── */
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px', gap: '16px', flexWrap: 'wrap' }}>
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--clr-text)', marginBottom: '2px' }}>{title}</h1>
        {subtitle && <p style={{ color: 'var(--clr-text-3)', fontSize: '13px' }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}

/* ── Status badge for appointments ─────────────────────────────── */
const STATUS_MAP = {
  PENDIENTE: { label: 'Pendiente', color: 'amber' },
  CONFIRMADO: { label: 'Confirmado', color: 'blue' },
  COMPLETADO: { label: 'Completado', color: 'green' },
  CANCELADO: { label: 'Cancelado', color: 'red' },
};
export function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || { label: status, color: 'gray' };
  return <Badge color={s.color}>{s.label}</Badge>;
}

/* ── Species icon ─────────────────────────────── */
const SPECIES_EMOJI = { PERRO: '🐕', GATO: '🐈', AVE: '🦜', REPTIL: '🦎', CONEJO: '🐇', HAMSTER: '🐹', OTRO: '🐾' };
export function SpeciesIcon({ species, size = 20 }) {
  return <span style={{ fontSize: size }}>{SPECIES_EMOJI[species] || '🐾'}</span>;
}

/* ── Pagination ─────────────────────────────── */
export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, total, limit } = pagination;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', gap: '12px', flexWrap: 'wrap' }}>
      <span style={{ fontSize: '13px', color: 'var(--clr-text-3)' }}>
        {(page - 1) * limit + 1}–{Math.min(page * limit, total)} de {total}
      </span>
      <div style={{ display: 'flex', gap: '6px' }}>
        <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>← Anterior</Button>
        <Button size="sm" variant="ghost" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Siguiente →</Button>
      </div>
    </div>
  );
}
