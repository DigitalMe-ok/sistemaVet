import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';
import {
  PageHeader, Button, Card, Input, Select, Modal, Spinner,
  Empty, Pagination, Badge, useToast
} from '../components/ui.jsx';

const ROLES = ['ADMIN', 'VETERINARIO', 'RECEPCIONISTA'];
const ROLE_COLORS = { ADMIN: 'red', VETERINARIO: 'blue', RECEPCIONISTA: 'green' };

function UserForm({ initial, onSave, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(initial || { firstName: '', lastName: '', email: '', password: '', phone: '', role: 'RECEPCIONISTA' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form };
    if (initial?.id && !payload.password) delete payload.password;
    const res = initial?.id
      ? await api.put(`/users/${initial.id}`, payload)
      : await api.post('/users', payload);
    if (res.status === 'success') onSave();
    else toast.error(res.message || 'Error');
    setLoading(false);
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Nombre *" required value={form.firstName} onChange={e => set('firstName', e.target.value)} />
        <Input label="Apellido *" required value={form.lastName} onChange={e => set('lastName', e.target.value)} />
      </div>
      <Input label="Email *" type="email" required value={form.email} onChange={e => set('email', e.target.value)} />
      <Input label={initial?.id ? 'Nueva contraseña (opcional)' : 'Contraseña *'} type="password" required={!initial?.id} value={form.password || ''} onChange={e => set('password', e.target.value)} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Teléfono" value={form.phone || ''} onChange={e => set('phone', e.target.value)} />
        <Select label="Rol" value={form.role} onChange={e => set('role', e.target.value)}>
          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
        </Select>
      </div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button type="submit" loading={loading}>{initial?.id ? 'Actualizar' : 'Crear usuario'}</Button>
      </div>
    </form>
  );
}

export default function Users() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await api.get(`/users?page=${page}&limit=15`);
    if (res.status === 'success') { setItems(res.data); setPagination(res.pagination); }
    setLoading(false);
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const deleteItem = async (id) => {
    if (!confirm('¿Desactivar este usuario?')) return;
    const res = await api.delete(`/users/${id}`);
    if (res.status === 'success') { toast.success('Usuario desactivado'); load(); }
    else toast.error(res.message);
  };

  return (
    <div>
      <PageHeader
        title="Usuarios del sistema"
        subtitle="Solo administradores"
        actions={<Button onClick={() => setModal({ mode: 'create' })}>+ Nuevo usuario</Button>}
      />

      <Card>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><Spinner /></div>
        ) : items.length === 0 ? (
          <Empty icon="👥" title="Sin usuarios" />
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--clr-border)', fontSize: '12px', color: 'var(--clr-text-3)' }}>
                    {['Usuario', 'Email', 'Teléfono', 'Rol', 'Estado', 'Acciones'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 500, fontSize: '14px' }}>{u.firstName} {u.lastName}</td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--clr-text-2)' }}>{u.email}</td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--clr-text-2)' }}>{u.phone || '—'}</td>
                      <td style={{ padding: '12px 16px' }}><Badge color={ROLE_COLORS[u.role] || 'gray'}>{u.role}</Badge></td>
                      <td style={{ padding: '12px 16px' }}><Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'Activo' : 'Inactivo'}</Badge></td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <Button size="sm" variant="ghost" onClick={() => setModal({ mode: 'edit', item: u })}>Editar</Button>
                          <Button size="sm" variant="danger" onClick={() => deleteItem(u.id)}>Desactivar</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '8px 16px' }}><Pagination pagination={pagination} onPage={setPage} /></div>
          </>
        )}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'edit' ? 'Editar usuario' : 'Nuevo usuario'} width={480}>
        {modal && (
          <UserForm
            initial={modal.item}
            onSave={() => { setModal(null); load(); toast.success('Guardado'); }}
            onClose={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
