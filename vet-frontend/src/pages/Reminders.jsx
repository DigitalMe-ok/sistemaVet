import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';
import {
  PageHeader, Button, Card, Input, Select, Modal, Spinner,
  Empty, Pagination, Badge, useToast, Textarea, SpeciesIcon
} from '../components/ui.jsx';
import { format, isPast } from 'date-fns';

const TYPES = ['VACUNA', 'CONTROL', 'TURNO', 'MEDICAMENTO', 'DESPARASITACION'];
const STATUSES = ['PENDIENTE', 'ENVIADO', 'COMPLETADO', 'CANCELADO'];
const TYPE_ICONS = { VACUNA: '💉', CONTROL: '🔍', TURNO: '📅', MEDICAMENTO: '💊', DESPARASITACION: '🪱' };
const STATUS_COLORS = { PENDIENTE: 'amber', ENVIADO: 'blue', COMPLETADO: 'green', CANCELADO: 'red' };

function ReminderForm({ initial, onSave, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(initial || { petId: '', type: 'VACUNA', title: '', description: '', dueDate: '' });
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    api.get('/pets?limit=200').then(r => { if (r.status === 'success') setPets(r.data); });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = initial?.id
      ? await api.put(`/reminders/${initial.id}`, form)
      : await api.post('/reminders', form);
    if (res.status === 'success') onSave();
    else toast.error(res.message || 'Error');
    setLoading(false);
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <Select label="Mascota *" value={form.petId} onChange={e => set('petId', e.target.value)} required>
        <option value="">Seleccionar mascota</option>
        {pets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
      </Select>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Select label="Tipo" value={form.type} onChange={e => set('type', e.target.value)}>
          {TYPES.map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {t}</option>)}
        </Select>
        <Input label="Fecha límite *" type="datetime-local" required value={form.dueDate ? form.dueDate.slice(0, 16) : ''} onChange={e => set('dueDate', e.target.value)} />
      </div>
      <Input label="Título *" required value={form.title} onChange={e => set('title', e.target.value)} />
      <Textarea label="Descripción" value={form.description || ''} onChange={e => set('description', e.target.value)} />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button type="submit" loading={loading}>{initial?.id ? 'Actualizar' : 'Crear recordatorio'}</Button>
      </div>
    </form>
  );
}

export default function Reminders() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (statusFilter) params.set('status', statusFilter);
    if (typeFilter) params.set('type', typeFilter);
    const [res, od] = await Promise.all([
      api.get(`/reminders?${params}`),
      api.get('/reminders/overdue'),
    ]);
    if (res.status === 'success') { setItems(res.data); setPagination(res.pagination); }
    if (od.status === 'success') setOverdue(od.data);
    setLoading(false);
  }, [page, statusFilter, typeFilter]);

  useEffect(() => { load(); }, [load]);

  const deleteItem = async (id) => {
    if (!confirm('¿Eliminar recordatorio?')) return;
    const res = await api.delete(`/reminders/${id}`);
    if (res.status === 'success') { toast.success('Eliminado'); load(); }
    else toast.error(res.message);
  };

  return (
    <div>
      <PageHeader
        title="Recordatorios"
        subtitle={overdue.length > 0 ? `⚠️ ${overdue.length} vencido${overdue.length !== 1 ? 's' : ''}` : ''}
        actions={<Button onClick={() => setModal({ mode: 'create' })}>+ Nuevo recordatorio</Button>}
      />

      {overdue.length > 0 && (
        <Card style={{ padding: '14px 18px', marginBottom: '20px', background: 'var(--clr-danger-bg)', border: '1px solid var(--clr-danger)' }}>
          <div style={{ fontWeight: 500, fontSize: '13px', color: 'var(--clr-danger)', marginBottom: '10px' }}>🔔 Recordatorios vencidos</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {overdue.slice(0, 5).map(r => (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--clr-surface)', borderRadius: 'var(--radius-md)', padding: '8px 12px', fontSize: '13px' }}>
                <span>{TYPE_ICONS[r.type]} <strong>{r.title}</strong> — {r.pet?.name}</span>
                <span style={{ color: 'var(--clr-danger)', fontWeight: 500 }}>Venció el {format(new Date(r.dueDate), 'dd/MM/yy')}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <Select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} style={{ maxWidth: 180 }}>
          <option value="">Todos los estados</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }} style={{ maxWidth: 180 }}>
          <option value="">Todos los tipos</option>
          {TYPES.map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {t}</option>)}
        </Select>
      </div>

      <Card>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><Spinner /></div>
        ) : items.length === 0 ? (
          <Empty icon="🔔" title="Sin recordatorios" />
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--clr-border)', fontSize: '12px', color: 'var(--clr-text-3)' }}>
                    {['Tipo', 'Título', 'Mascota', 'Vence', 'Estado', 'Acciones'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map(r => {
                    const expired = isPast(new Date(r.dueDate)) && r.status === 'PENDIENTE';
                    return (
                      <tr key={r.id} style={{ borderBottom: '1px solid var(--clr-border)', background: expired ? 'var(--clr-danger-bg)' : '' }}>
                        <td style={{ padding: '12px 16px', fontSize: '18px' }}>{TYPE_ICONS[r.type]}</td>
                        <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500 }}>{r.title}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                            <SpeciesIcon species={r.pet?.species} size={14} />
                            {r.pet?.name}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '13px', color: expired ? 'var(--clr-danger)' : 'var(--clr-text-2)', fontWeight: expired ? 600 : 400 }}>
                          {format(new Date(r.dueDate), 'dd/MM/yyyy HH:mm')}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <Badge color={STATUS_COLORS[r.status] || 'gray'}>{r.status}</Badge>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <Button size="sm" variant="ghost" onClick={() => setModal({ mode: 'edit', item: r })}>Editar</Button>
                            <Button size="sm" variant="danger" onClick={() => deleteItem(r.id)}>🗑</Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '8px 16px' }}><Pagination pagination={pagination} onPage={setPage} /></div>
          </>
        )}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'edit' ? 'Editar recordatorio' : 'Nuevo recordatorio'} width={480}>
        {modal && (
          <ReminderForm
            initial={modal.item}
            onSave={() => { setModal(null); load(); toast.success('Guardado'); }}
            onClose={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
