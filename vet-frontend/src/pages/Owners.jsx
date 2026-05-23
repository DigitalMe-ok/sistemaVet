import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';
import {
  PageHeader, Button, Card, Input, Modal, Spinner,
  Empty, Pagination, Badge, useToast, Textarea
} from '../components/ui.jsx';

function OwnerForm({ initial, onSave, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(initial || {
    firstName: '', lastName: '', email: '', phone: '', address: '', city: '', notes: '',
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = initial?.id
      ? await api.put(`/owners/${initial.id}`, form)
      : await api.post('/owners', form);
    if (res.status === 'success') onSave();
    else toast.error(res.message || 'Error al guardar');
    setLoading(false);
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Nombre *" required value={form.firstName} onChange={e => set('firstName', e.target.value)} />
        <Input label="Apellido *" required value={form.lastName} onChange={e => set('lastName', e.target.value)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Teléfono *" required value={form.phone} onChange={e => set('phone', e.target.value)} />
        <Input label="Email" type="email" value={form.email || ''} onChange={e => set('email', e.target.value)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Dirección" value={form.address || ''} onChange={e => set('address', e.target.value)} />
        <Input label="Ciudad" value={form.city || ''} onChange={e => set('city', e.target.value)} />
      </div>
      <Textarea label="Notas" value={form.notes || ''} onChange={e => set('notes', e.target.value)} />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button type="submit" loading={loading}>{initial?.id ? 'Actualizar' : 'Crear dueño'}</Button>
      </div>
    </form>
  );
}

function initials(o) {
  return `${o.firstName?.[0] || ''}${o.lastName?.[0] || ''}`.toUpperCase();
}

export default function Owners() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [detail, setDetail] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (search) params.set('search', search);
    const res = await api.get(`/owners?${params}`);
    if (res.status === 'success') { setItems(res.data); setPagination(res.pagination); }
    setLoading(false);
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const openDetail = async (id) => {
    const res = await api.get(`/owners/${id}`);
    if (res.status === 'success') setDetail(res.data);
  };

  const deleteItem = async (id) => {
    if (!confirm('¿Desactivar este dueño?')) return;
    const res = await api.delete(`/owners/${id}`);
    if (res.status === 'success') { toast.success('Dueño desactivado'); load(); }
    else toast.error(res.message);
  };

  const AVATAR_COLORS = ['#1D9E75', '#185FA5', '#BA7517', '#A32D2D', '#534AB7'];

  return (
    <div>
      <PageHeader
        title="Dueños"
        subtitle={pagination ? `${pagination.total} registrados` : ''}
        actions={<Button onClick={() => setModal({ mode: 'create' })}>+ Nuevo dueño</Button>}
      />

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <Input placeholder="Buscar por nombre, teléfono, email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ maxWidth: 320 }} />
      </div>

      <Card>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><Spinner /></div>
        ) : items.length === 0 ? (
          <Empty icon="👤" title="Sin dueños" subtitle="Registra el primer dueño con el botón de arriba" />
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--clr-border)', fontSize: '12px', color: 'var(--clr-text-3)' }}>
                    {['Dueño', 'Teléfono', 'Email', 'Ciudad', 'Estado', 'Acciones'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((o, i) => (
                    <tr key={o.id} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                            background: AVATAR_COLORS[i % AVATAR_COLORS.length] + '22',
                            border: `1.5px solid ${AVATAR_COLORS[i % AVATAR_COLORS.length]}44`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '12px', fontWeight: 600, color: AVATAR_COLORS[i % AVATAR_COLORS.length],
                          }}>
                            {initials(o)}
                          </div>
                          <button onClick={() => openDetail(o.id)} style={{
                            fontWeight: 500, fontSize: '14px', color: 'var(--clr-text)', cursor: 'pointer',
                            textAlign: 'left',
                          }}>
                            {o.firstName} {o.lastName}
                          </button>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--clr-text-2)' }}>{o.phone}</td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--clr-text-2)' }}>{o.email || '—'}</td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--clr-text-2)' }}>{o.city || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <Badge color={o.isActive ? 'green' : 'red'}>{o.isActive ? 'Activo' : 'Inactivo'}</Badge>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <Button size="sm" variant="ghost" onClick={() => setModal({ mode: 'edit', item: o })}>Editar</Button>
                          <Button size="sm" variant="danger" onClick={() => deleteItem(o.id)}>🗑</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '8px 16px' }}>
              <Pagination pagination={pagination} onPage={setPage} />
            </div>
          </>
        )}
      </Card>

      {/* Create / Edit modal */}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'edit' ? 'Editar dueño' : 'Nuevo dueño'} width={560}>
        {modal && (
          <OwnerForm
            initial={modal.item}
            onSave={() => { setModal(null); load(); toast.success(modal.mode === 'edit' ? 'Dueño actualizado' : 'Dueño creado'); }}
            onClose={() => setModal(null)}
          />
        )}
      </Modal>

      {/* Detail modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`${detail?.firstName} ${detail?.lastName}`} width={480}>
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
              <div><span style={{ color: 'var(--clr-text-3)' }}>Teléfono</span><br /><strong>{detail.phone}</strong></div>
              <div><span style={{ color: 'var(--clr-text-3)' }}>Email</span><br /><strong>{detail.email || '—'}</strong></div>
              <div><span style={{ color: 'var(--clr-text-3)' }}>Ciudad</span><br /><strong>{detail.city || '—'}</strong></div>
              <div><span style={{ color: 'var(--clr-text-3)' }}>Dirección</span><br /><strong>{detail.address || '—'}</strong></div>
            </div>
            {detail.notes && <div style={{ fontSize: '13px', color: 'var(--clr-text-2)', background: 'var(--clr-surface2)', padding: '10px', borderRadius: 'var(--radius-md)' }}>{detail.notes}</div>}
            <div>
              <div style={{ fontWeight: 500, fontSize: '13px', marginBottom: '8px' }}>Mascotas ({detail.pets?.length || 0})</div>
              {detail.pets?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {detail.pets.map(p => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', background: 'var(--clr-surface2)', borderRadius: 'var(--radius-md)', fontSize: '13px' }}>
                      <span style={{ fontSize: '18px' }}>
                        {p.species === 'PERRO' ? '🐕' : p.species === 'GATO' ? '🐈' : '🐾'}
                      </span>
                      <span style={{ fontWeight: 500 }}>{p.name}</span>
                      <span style={{ color: 'var(--clr-text-3)' }}>{p.breed || p.species}</span>
                      {p.weight && <Badge color="gray">{p.weight} kg</Badge>}
                    </div>
                  ))}
                </div>
              ) : <p style={{ color: 'var(--clr-text-3)', fontSize: '13px' }}>Sin mascotas registradas</p>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
