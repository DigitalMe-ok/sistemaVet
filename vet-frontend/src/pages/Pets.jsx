import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import {
  PageHeader, Button, Card, Input, Select, Modal, Spinner,
  Empty, Pagination, SpeciesIcon, Badge, useToast, Textarea
} from '../components/ui.jsx';

const SPECIES = ['PERRO', 'GATO', 'AVE', 'REPTIL', 'CONEJO', 'HAMSTER', 'OTRO'];

function PetForm({ initial, onSave, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(initial || {
    name: '', species: 'PERRO', breed: '', birthDate: '', weight: '', microchip: '', observations: '', ownerId: '',
  });
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/owners?limit=200').then(r => { if (r.status === 'success') setOwners(r.data); });
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form };
    if (payload.weight) payload.weight = Number(payload.weight);
    if (!payload.birthDate) delete payload.birthDate;
    const res = initial?.id
      ? await api.put(`/pets/${initial.id}`, payload)
      : await api.post('/pets', payload);
    if (res.status === 'success') onSave();
    else toast.error(res.message || 'Error al guardar');
    setLoading(false);
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Nombre *" required value={form.name} onChange={e => set('name', e.target.value)} />
        <Select label="Especie *" value={form.species} onChange={e => set('species', e.target.value)}>
          {SPECIES.map(s => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Raza" value={form.breed || ''} onChange={e => set('breed', e.target.value)} />
        <Input label="Peso (kg)" type="number" step="0.1" min="0" value={form.weight || ''} onChange={e => set('weight', e.target.value)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Input label="Fecha de nacimiento" type="date" value={form.birthDate ? form.birthDate.slice(0, 10) : ''} onChange={e => set('birthDate', e.target.value)} />
        <Input label="Microchip" value={form.microchip || ''} onChange={e => set('microchip', e.target.value)} />
      </div>
      <Select label="Dueño *" value={form.ownerId} onChange={e => set('ownerId', e.target.value)} required>
        <option value="">Seleccionar dueño</option>
        {owners.map(o => <option key={o.id} value={o.id}>{o.firstName} {o.lastName} — {o.phone}</option>)}
      </Select>
      <Textarea label="Observaciones" value={form.observations || ''} onChange={e => set('observations', e.target.value)} />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
        <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button type="submit" loading={loading}>{initial?.id ? 'Actualizar' : 'Crear mascota'}</Button>
      </div>
    </form>
  );
}

export default function Pets() {
  const toast = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (search) params.set('search', search);
    if (speciesFilter) params.set('species', speciesFilter);
    const res = await api.get(`/pets?${params}`);
    if (res.status === 'success') { setItems(res.data); setPagination(res.pagination); }
    setLoading(false);
  }, [page, search, speciesFilter]);

  useEffect(() => { load(); }, [load]);

  const deleteItem = async (id) => {
    if (!confirm('¿Desactivar esta mascota?')) return;
    const res = await api.delete(`/pets/${id}`);
    if (res.status === 'success') { toast.success('Mascota desactivada'); load(); }
    else toast.error(res.message);
  };

  return (
    <div>
      <PageHeader
        title="Mascotas"
        subtitle={pagination ? `${pagination.total} registradas` : ''}
        actions={<Button onClick={() => setModal({ mode: 'create' })}>+ Nueva mascota</Button>}
      />

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <Input placeholder="Buscar por nombre, raza..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ maxWidth: 260 }} />
        <Select value={speciesFilter} onChange={e => { setSpeciesFilter(e.target.value); setPage(1); }} style={{ maxWidth: 160 }}>
          <option value="">Todas las especies</option>
          {SPECIES.map(s => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
        {loading ? (
          <div style={{ gridColumn: '1/-1', display: 'flex', justifyContent: 'center', padding: '40px' }}><Spinner /></div>
        ) : items.length === 0 ? (
          <div style={{ gridColumn: '1/-1' }}>
            <Card><Empty icon="🐾" title="Sin mascotas" subtitle="Registra la primera mascota con el botón de arriba" /></Card>
          </div>
        ) : items.map(pet => (
          <Card key={pet.id} style={{ padding: '16px', cursor: 'pointer', transition: 'box-shadow .15s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 'var(--radius-md)',
                  background: 'var(--clr-brand-light)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '22px',
                }}>
                  <SpeciesIcon species={pet.species} size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{pet.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--clr-text-3)' }}>{pet.breed || pet.species}</div>
                </div>
              </div>
            </div>

            {pet.owner && (
              <div style={{ fontSize: '12px', color: 'var(--clr-text-2)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                👤 {pet.owner.firstName} {pet.owner.lastName}
              </div>
            )}

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
              {pet.weight && <Badge color="gray">{pet.weight} kg</Badge>}
              {pet.microchip && <Badge color="blue">🔖 Chip</Badge>}
              {!pet.isActive && <Badge color="red">Inactiva</Badge>}
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <Button size="sm" variant="secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setModal({ mode: 'edit', item: pet })}>Editar</Button>
              <Button size="sm" variant="danger" onClick={() => deleteItem(pet.id)}>🗑</Button>
            </div>
          </Card>
        ))}
      </div>

      {!loading && items.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <Pagination pagination={pagination} onPage={setPage} />
        </div>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'edit' ? 'Editar mascota' : 'Nueva mascota'} width={560}>
        {modal && (
          <PetForm
            initial={modal.item}
            onSave={() => { setModal(null); load(); toast.success(modal.mode === 'edit' ? 'Mascota actualizada' : 'Mascota creada'); }}
            onClose={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
