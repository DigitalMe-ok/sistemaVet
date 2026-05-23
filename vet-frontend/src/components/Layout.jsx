import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const NAV = [
  { to: '/dashboard', label: 'Inicio', icon: '🏠' },
  { to: '/appointments', label: 'Turnos', icon: '📅' },
  { to: '/pets', label: 'Mascotas', icon: '🐾' },
  { to: '/owners', label: 'Dueños', icon: '👤' },
  { to: '/medical-records', label: 'Historial clínico', icon: '🏥' },
  { to: '/reminders', label: 'Recordatorios', icon: '🔔' },
];

const NAV_ADMIN = [
  { to: '/users', label: 'Usuarios', icon: '👥' },
];

const roleLabel = { ADMIN: 'Administrador', VETERINARIO: 'Veterinario', RECEPCIONISTA: 'Recepcionista' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const links = user?.role === 'ADMIN' ? [...NAV, ...NAV_ADMIN] : NAV;

  const sidebar = (
    <aside style={{
      width: 220, flexShrink: 0, height: '100%',
      display: 'flex', flexDirection: 'column',
      background: 'var(--clr-surface)', borderRight: '1px solid var(--clr-border)',
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--clr-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '24px' }}>🐾</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--clr-brand)' }}>VetSaaS</div>
            <div style={{ fontSize: '11px', color: 'var(--clr-text-3)' }}>Gestión veterinaria</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', overflow: 'auto' }}>
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to} to={to}
            onClick={() => setMobileOpen(false)}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '8px 10px', borderRadius: 'var(--radius-md)',
              marginBottom: '2px', fontSize: '14px', fontWeight: isActive ? 500 : 400,
              color: isActive ? 'var(--clr-brand-text)' : 'var(--clr-text-2)',
              background: isActive ? 'var(--clr-brand-light)' : 'transparent',
              transition: 'background .15s, color .15s',
            })}
          >
            <span>{icon}</span> {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--clr-border)' }}>
        <div style={{ marginBottom: '10px' }}>
          <div style={{ fontWeight: 500, fontSize: '13px', color: 'var(--clr-text)' }}>
            {user?.firstName} {user?.lastName}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--clr-text-3)' }}>
            {roleLabel[user?.role] || user?.role}
          </div>
        </div>
        <button onClick={handleLogout} style={{
          width: '100%', padding: '7px 10px', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--clr-border)', background: 'transparent',
          color: 'var(--clr-text-2)', fontSize: '13px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          🚪 Cerrar sesión
        </button>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Desktop sidebar */}
      <div style={{ display: 'none' }} className="sidebar-desktop">
        {sidebar}
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex' }}
          onClick={() => setMobileOpen(false)}
        >
          <div onClick={e => e.stopPropagation()} style={{ height: '100%' }}>
            {sidebar}
          </div>
        </div>
      )}

      {/* Desktop: show sidebar via CSS */}
      <style>{`
        @media (min-width: 768px) {
          .sidebar-desktop { display: flex !important; }
          .mobile-header { display: none !important; }
        }
        @media (max-width: 767px) {
          .sidebar-desktop { display: none !important; }
        }
      `}</style>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Mobile header */}
        <div className="mobile-header" style={{
          padding: '12px 16px', borderBottom: '1px solid var(--clr-border)',
          background: 'var(--clr-surface)', display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <button onClick={() => setMobileOpen(true)} style={{ fontSize: '20px' }}>☰</button>
          <span style={{ fontWeight: 600, color: 'var(--clr-brand)' }}>🐾 VetSaaS</span>
        </div>

        <div style={{ flex: 1, padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
