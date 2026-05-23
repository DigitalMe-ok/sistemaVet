import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { Button, Input } from '../components/ui.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await login(form.email, form.password);
    if (res.ok) navigate('/dashboard');
    else setError(res.message);
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--clr-bg)', padding: '16px',
    }}>
      <div style={{
        width: '100%', maxWidth: 380,
        background: 'var(--clr-surface)', borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--clr-border)', padding: '36px 32px',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '40px', marginBottom: '8px' }}>🐾</div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--clr-brand)' }}>VetSaaS</h1>
          <p style={{ fontSize: '13px', color: 'var(--clr-text-3)', marginTop: '4px' }}>Sistema de gestión veterinaria</p>
        </div>

        <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Correo electrónico"
            type="email" required autoFocus
            placeholder="admin@vetsaas.com"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          />
          <Input
            label="Contraseña"
            type="password" required
            placeholder="••••••••"
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          />

          {error && (
            <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--clr-danger-bg)', color: 'var(--clr-danger)', fontSize: '13px' }}>
              {error}
            </div>
          )}

          <Button type="submit" loading={loading} size="lg" style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}>
            Iniciar sesión
          </Button>
        </form>

        <div style={{ marginTop: '20px', padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--clr-surface2)', fontSize: '12px', color: 'var(--clr-text-3)' }}>
          <strong style={{ color: 'var(--clr-text-2)', display: 'block', marginBottom: '6px' }}>Credenciales de prueba:</strong>
          admin@vetsaas.com / Admin123!
        </div>
      </div>
    </div>
  );
}
