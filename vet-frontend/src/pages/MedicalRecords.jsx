import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';
import {
  PageHeader, Button, Card, Input, Select, Modal, Spinner,
  Empty, Pagination, Badge, useToast, Textarea, SpeciesIcon
} from '../components/ui.jsx';
import { format } from 'date-fns';
import { useAuth } from '../hooks/useAuth.jsx';

function MedicalRecordForm({ initial, onSave, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(initial || {
    petId: '', veterinarianId: '', diagnosis: '', treatment: '', observations: '', weight: '', temperature: '',
  });
  const [pets, setPets] = useState([]);
  const [vets, setVets] = useState([]);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    api.get('/pets?limit=200').then(r => { if (r.status === 'success') setPets(r.data); });
    api.get('/users?limit=50').then(r => { if (r.status === 'success') setVets(r.data); });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form };
    if (payload.weight) payload.weight = Number(payload.weight);
    if (payload.temperature) payload.temperature = Number(payload.temperature);
    const res = initial?.id
      ? await api.put(`/medical-records/${initial.id}`, payload)
      : await api.post('/medical-records', payload);
    if (res.status === 'success') onSave();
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
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Peso (kg)" type="number" step="0.1" value={form.weight || ''} onChange={e => set('weight', e.target.value)} />
        <Input label="Temperatura (°C)" type="number" step="0.1" value={form.temperature || ''} onChange={e => set('temperature', e.target.value)} />
      </div>
      <Textarea label="Diagnóstico" value={form.diagnosis || ''} onChange={e => set('diagnosis', e.target.value)} />
      <Textarea label="Tratamiento" value={form.treatment || ''} onChange={e => set('treatment', e.target.value)} />
      <Textarea label="Observaciones" value={form.observations || ''} onChange={e => set('observations', e.target.value)} />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button type="submit" loading={loading}>{initial?.id ? 'Actualizar' : 'Crear historial'}</Button>
      </div>
    </form>
  );
}

function RecordDetail({ record, onClose, onRefresh }) {
  const toast = useToast();
  const { user } = useAuth();
  const canWrite = user?.role !== 'RECEPCIONISTA';
  const [vaccineForm, setVaccineForm] = useState({ name: '', brand: '', dose: '', applicationDate: '', nextDueDate: '', lot: '', notes: '' });
  const [medForm, setMedForm] = useState({ name: '', dose: '', frequency: '', duration: '', startDate: '', endDate: '', notes: '' });
  const [showVForm, setShowVForm] = useState(false);
  const [showMForm, setShowMForm] = useState(false);

  const addVaccine = async (e) => {
    e.preventDefault();
    const res = await api.post(`/medical-records/${record.id}/vaccines`, vaccineForm);
    if (res.status === 'success') { toast.success('Vacuna agregada'); onRefresh(); setShowVForm(false); }
    else toast.error(res.message);
  };

  const addMed = async (e) => {
    e.preventDefault();
    const res = await api.post(`/medical-records/${record.id}/medications`, medForm);
    if (res.status === 'success') { toast.success('Medicamento agregado'); onRefresh(); setShowMForm(false); }
    else toast.error(res.message);
  };

  const delVaccine = async (vid) => {
    if (!confirm('¿Eliminar vacuna?')) return;
    await api.delete(`/medical-records/${record.id}/vaccines/${vid}`);
    toast.success('Vacuna eliminada'); onRefresh();
  };

  const delMed = async (mid) => {
    if (!confirm('¿Eliminar medicamento?')) return;
    await api.delete(`/medical-records/${record.id}/medications/${mid}`);
    toast.success('Medicamento eliminado'); onRefresh();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
        <div><span style={{ color: 'var(--clr-text-3)' }}>Mascota</span><br />
          <strong>{record.pet?.name}</strong> <SpeciesIcon species={record.pet?.species} size={14} />
        </div>
        <div><span style={{ color: 'var(--clr-text-3)' }}>Veterinario</span><br />
          <strong>Dr/a. {record.veterinarian?.firstName} {record.veterinarian?.lastName}</strong>
        </div>
        <div><span style={{ color: 'var(--clr-text-3)' }}>Fecha</span><br /><strong>{format(new Date(record.date), 'dd/MM/yyyy HH:mm')}</strong></div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {record.weight && <div><span style={{ color: 'var(--clr-text-3)' }}>Peso</span><br /><strong>{record.weight} kg</strong></div>}
          {record.temperature && <div><span style={{ color: 'var(--clr-text-3)' }}>Temp.</span><br /><strong>{record.temperature}°C</strong></div>}
        </div>
      </div>

      {record.diagnosis && (
        <div style={{ background: 'var(--clr-info-bg)', borderRadius: 'var(--radius-md)', padding: '12px', fontSize: '13px' }}>
          <div style={{ fontWeight: 500, color: 'var(--clr-info)', marginBottom: '4px' }}>🔍 Diagnóstico</div>
          {record.diagnosis}
        </div>
      )}
      {record.treatment && (
        <div style={{ background: 'var(--clr-brand-light)', borderRadius: 'var(--radius-md)', padding: '12px', fontSize: '13px' }}>
          <div style={{ fontWeight: 500, color: 'var(--clr-brand-text)', marginBottom: '4px' }}>💊 Tratamiento</div>
          {record.treatment}
        </div>
      )}

      {/* Vaccines */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontWeight: 500, fontSize: '13px' }}>💉 Vacunas ({record.vaccines?.length || 0})</span>
          {canWrite && <Button size="sm" variant="secondary" onClick={() => setShowVForm(!showVForm)}>+ Agregar</Button>}
        </div>
        {showVForm && (
          <form onSubmit={addVaccine} style={{ background: 'var(--clr-surface2)', borderRadius: 'var(--radius-md)', padding: '12px', marginBottom: '10px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <Input label="Nombre *" required value={vaccineForm.name} onChange={e => setVaccineForm(f => ({ ...f, name: e.target.value }))} />
            <Input label="Marca" value={vaccineForm.brand} onChange={e => setVaccineForm(f => ({ ...f, brand: e.target.value }))} />
            <Input label="Dosis" value={vaccineForm.dose} onChange={e => setVaccineForm(f => ({ ...f, dose: e.target.value }))} />
            <Input label="Fecha aplicación *" type="date" required value={vaccineForm.applicationDate} onChange={e => setVaccineForm(f => ({ ...f, applicationDate: e.target.value }))} />
            <Input label="Próxima dosis" type="date" value={vaccineForm.nextDueDate} onChange={e => setVaccineForm(f => ({ ...f, nextDueDate: e.target.value }))} />
            <Input label="Lote" value={vaccineForm.lot} onChange={e => setVaccineForm(f => ({ ...f, lot: e.target.value }))} />
            <div style={{ gridColumn: '1/-1', display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowVForm(false)}>Cancelar</Button>
              <Button type="submit" size="sm">Guardar</Button>
            </div>
          </form>
        )}
        {record.vaccines?.map(v => (
          <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: 'var(--clr-surface2)', borderRadius: 'var(--radius-md)', marginBottom: '6px', fontSize: '13px' }}>
            <span><strong>{v.name}</strong> {v.brand && `(${v.brand})`} · {format(new Date(v.applicationDate), 'dd/MM/yy')}</span>
            {canWrite && <Button size="sm" variant="danger" onClick={() => delVaccine(v.id)}>🗑</Button>}
          </div>
        ))}
      </div>

      {/* Medications */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontWeight: 500, fontSize: '13px' }}>💊 Medicamentos ({record.medications?.length || 0})</span>
          {canWrite && <Button size="sm" variant="secondary" onClick={() => setShowMForm(!showMForm)}>+ Agregar</Button>}
        </div>
        {showMForm && (
          <form onSubmit={addMed} style={{ background: 'var(--clr-surface2)', borderRadius: 'var(--radius-md)', padding: '12px', marginBottom: '10px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <Input label="Nombre *" required value={medForm.name} onChange={e => setMedForm(f => ({ ...f, name: e.target.value }))} />
            <Input label="Dosis *" required value={medForm.dose} onChange={e => setMedForm(f => ({ ...f, dose: e.target.value }))} />
            <Input label="Frecuencia *" required value={medForm.frequency} onChange={e => setMedForm(f => ({ ...f, frequency: e.target.value }))} />
            <Input label="Duración" value={medForm.duration} onChange={e => setMedForm(f => ({ ...f, duration: e.target.value }))} />
            <Input label="Inicio *" type="date" required value={medForm.startDate} onChange={e => setMedForm(f => ({ ...f, startDate: e.target.value }))} />
            <Input label="Fin" type="date" value={medForm.endDate} onChange={e => setMedForm(f => ({ ...f, endDate: e.target.value }))} />
            <div style={{ gridColumn: '1/-1', display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowMForm(false)}>Cancelar</Button>
              <Button type="submit" size="sm">Guardar</Button>
            </div>
          </form>
        )}
        {record.medications?.map(m => (
          <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: 'var(--clr-surface2)', borderRadius: 'var(--radius-md)', marginBottom: '6px', fontSize: '13px' }}>
            <span><strong>{m.name}</strong> · {m.dose} · {m.frequency}</span>
            {canWrite && <Button size="sm" variant="danger" onClick={() => delMed(m.id)}>🗑</Button>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MedicalRecords() {
  const toast = useToast();
  const { user } = useAuth();
  const canWrite = user?.role !== 'RECEPCIONISTA';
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
    const res = await api.get(`/medical-records?${params}`);
    if (res.status === 'success') { setItems(res.data); setPagination(res.pagination); }
    setLoading(false);
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const openDetail = async (id) => {
    const res = await api.get(`/medical-records/${id}`);
    if (res.status === 'success') setDetail(res.data);
  };

  const refreshDetail = async () => {
    if (detail) { const res = await api.get(`/medical-records/${detail.id}`); if (res.status === 'success') setDetail(res.data); }
    load();
  };

  return (
    <div>
      <PageHeader
        title="Historial clínico"
        subtitle={pagination ? `${pagination.total} registros` : ''}
        actions={canWrite && <Button onClick={() => setModal({ mode: 'create' })}>+ Nueva consulta</Button>}
      />

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <Input placeholder="Buscar..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ maxWidth: 300 }} />
      </div>

      <Card>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><Spinner /></div>
        ) : items.length === 0 ? (
          <Empty icon="🏥" title="Sin historiales" />
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--clr-border)', fontSize: '12px', color: 'var(--clr-text-3)' }}>
                    {['Fecha', 'Mascota', 'Veterinario', 'Diagnóstico', 'Vacunas', 'Medicamentos', 'Acciones'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map(r => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                      <td style={{ padding: '12px 16px', fontSize: '13px', whiteSpace: 'nowrap' }}>{format(new Date(r.date), 'dd/MM/yyyy')}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                          <SpeciesIcon species={r.pet?.species} size={16} />
                          <span style={{ fontWeight: 500 }}>{r.pet?.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--clr-text-2)' }}>
                        Dr/a. {r.veterinarian?.lastName}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', maxWidth: 200 }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--clr-text-2)' }}>
                          {r.diagnosis || '—'}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <Badge color={r._count?.vaccines > 0 ? 'blue' : 'gray'}>{r._count?.vaccines || 0}</Badge>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <Badge color={r._count?.medications > 0 ? 'amber' : 'gray'}>{r._count?.medications || 0}</Badge>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <Button size="sm" variant="secondary" onClick={() => openDetail(r.id)}>Ver</Button>
                          {canWrite && <Button size="sm" variant="ghost" onClick={() => setModal({ mode: 'edit', item: r })}>Editar</Button>}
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

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'edit' ? 'Editar consulta' : 'Nueva consulta'} width={560}>
        {modal && (
          <MedicalRecordForm
            initial={modal.item}
            onSave={() => { setModal(null); load(); toast.success('Guardado'); }}
            onClose={() => setModal(null)}
          />
        )}
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Detalle de consulta" width={600}>
        {detail && <RecordDetail record={detail} onClose={() => setDetail(null)} onRefresh={refreshDetail} />}
      </Modal>
    </div>
  );
}
