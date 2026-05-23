import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';
import {
  PageHeader, Button, Card, Input, Select, Modal, Spinner,
  Empty, Pagination, StatusBadge, SpeciesIcon, Badge, useToast
} from '../components/ui.jsx';
import { format } from 'date-fns';

const STATUSES = ['PENDIENTE', 'CONFIRMADO', 'COMPLETADO', 'CANCELADO'];

function AppointmentForm({ initial, onSave, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(initial || {
    petId: '', veterinarianId: '', date: '', duration: 30, reason: '', notes: '',
  });
  const [pets, setPets] = useState([]);
  const [vets, setVets] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/pets?limit=200').then(r => { if (r.status === 'success') setPets(r.data); });
    api.get('/users?limit=50').then(r => { if (r.status === 'success') setVets(r.data.filter(u => u.role === 'VETERINARIO' || u.role === 'ADMIN')); });
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form, duration: Number(form.duration) };
    const res = initial?.id
      ? await api.put(`/appointments/${initial.id}`, payload)
      : await api.post('/appointments', payload);
    if (res.status === 'success') { onSave(); }
    else toast.error(res.message || 'Error al guardar');
    setLoading(false);
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <Select label="Mascota *" value={form.petId} onChange={e => set('petId', e.target.value)} required>
        <option value="">Seleccionar mascota</option>
        {pets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
      </Select>
      <Select label="Veterinario *" value={form.veterinarianId} onChange={e => set('veterinarianId', e.target.value)} required>
        <option value="">Seleccionar veterinario</option>
        {vets.map(v => <option key={v.id} value={v.id}>Dr/a. {v.firstName} {v.lastName}</option>)}
      </Select>
      <Input label="Fecha y hora *" type="datetime-local" required value={form.date ? form.date.slice(0, 16) : ''} onChange={e => set('date', e.target.value)} />
      <Input label="Duración (minutos)" type="number" min={10} max={120} value={form.duration} onChange={e => set('duration', e.target.value)} />
      <Input label="Motivo *" required placeholder="Consulta, vacunación, etc." value={form.reason} onChange={e => set('reason', e.target.value)} />
      <Input label="Notas" placeholder="Observaciones adicionales" value={form.notes || ''} onChange={e => set('notes', e.target.value)} />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button type="submit" loading={loading}>{initial?.id ? 'Actualizar' : 'Crear turno'}</Button>
      </div>
    </form>
  );
}

export default function Appointments() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | {mode: 'create'|'edit', item?}
  const [todayItems, setTodayItems] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (search) params.set('search', search);
    if (statusFilter) params.set('status', statusFilter);
    const res = await api.get(`/appointments?${params}`);
    if (res.status === 'success') { setItems(res.data); setPagination(res.pagination); }
    setLoading(false);
  }, [page, search, statusFilter]);

  useEffect(() => {
    api.get('/appointments/today').then(r => { if (r.status === 'success') setTodayItems(r.data); });
  }, []);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (id, status) => {
    const res = await api.patch(`/appointments/${id}/status`, { status });
    if (res.status === 'success') { toast.success('Estado actualizado'); load(); }
    else toast.error(res.message);
  };

  const deleteItem = async (id) => {
    if (!confirm('¿Cancelar este turno?')) return;
    const res = await api.delete(`/appointments/${id}`);
    if (res.status === 'success') { toast.success('Turno cancelado'); load(); }
    else toast.error(res.message);
  };

  return (
    <div>
      <PageHeader
        title="Turnos"
        subtitle={`${todayItems.length} turno${todayItems.length !== 1 ? 's' : ''} hoy`}
        actions={<Button onClick={() => setModal({ mode: 'create' })}>+ Nuevo turno</Button>}
      />

      {/* Today strip */}
      {todayItems.length > 0 && (
        <Card style={{ padding: '14px 18px', marginBottom: '20px', background: 'var(--clr-brand-light)', border: '1px solid var(--clr-brand)' }}>
          <div style={{ fontWeight: 500, fontSize: '13px', color: 'var(--clr-brand-text)', marginBottom: '10px' }}>📅 Hoy</div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {todayItems.map(a => (
              <div key={a.id} style={{
                padding: '6px 12px', borderRadius: 'var(--radius-md)',
                background: 'var(--clr-surface)', border: '1px solid var(--clr-border)',
                fontSize: '13px',
              }}>
                <span style={{ fontWeight: 500 }}>{format(new Date(a.date), 'HH:mm')}</span>
                {' · '}{a.pet?.name} · <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <Input placeholder="Buscar..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ maxWidth: 240 }} />
        <Select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} style={{ maxWidth: 180 }}>
          <option value="">Todos los estados</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>

      <Card>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><Spinner /></div>
        ) : items.length === 0 ? (
          <Empty icon="📅" title="Sin turnos" subtitle="Crea el primer turno con el botón de arriba" />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--clr-border)', fontSize: '12px', color: 'var(--clr-text-3)' }}>
                  {['Fecha', 'Mascota', 'Veterinario', 'Motivo', 'Estado', 'Acciones'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                    <td style={{ padding: '12px 16px', fontSize: '13px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 500 }}>{format(new Date(a.date), 'dd/MM/yyyy')}</div>
                      <div style={{ color: 'var(--clr-text-3)' }}>{format(new Date(a.date), 'HH:mm')}</div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <SpeciesIcon species={a.pet?.species} />
                        <span style={{ fontWeight: 500 }}>{a.pet?.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--clr-text-2)' }}>
                      {a.veterinarian ? `Dr/a. ${a.veterinarian.lastName}` : '—'}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', maxWidth: 200 }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.reason}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}><StatusBadge status={a.status} /></td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {a.status === 'PENDIENTE' && (
                          <Button size="sm" variant="secondary" onClick={() => changeStatus(a.id, 'CONFIRMADO')}>Confirmar</Button>
                        )}
                        {(a.status === 'PENDIENTE' || a.status === 'CONFIRMADO') && (
                          <Button size="sm" variant="secondary" onClick={() => changeStatus(a.id, 'COMPLETADO')}>Completar</Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setModal({ mode: 'edit', item: a })}>Editar</Button>
                        {a.status !== 'CANCELADO' && (
                          <Button size="sm" variant="danger" onClick={() => deleteItem(a.id)}>Cancelar</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ padding: '8px 16px' }}>
              <Pagination pagination={pagination} onPage={setPage} />
            </div>
          </div>
        )}
      </Card>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.mode === 'edit' ? 'Editar turno' : 'Nuevo turno'}
        width={520}
      >
        {modal && (
          <AppointmentForm
            initial={modal.item}
            onSave={() => { setModal(null); load(); toast.success(modal.mode === 'edit' ? 'Turno actualizado' : 'Turno creado'); }}
            onClose={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
