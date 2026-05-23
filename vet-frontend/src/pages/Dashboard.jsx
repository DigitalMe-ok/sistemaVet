import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { api } from '../api/client.js';
import { Card, Spinner, StatusBadge, SpeciesIcon } from '../components/ui.jsx';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const PIE_COLORS = ['#1D9E75', '#5DCAA5', '#BA7517', '#185FA5', '#A32D2D', '#9B9993'];

function StatCard({ label, value, sub, icon, color }) {
  return (
    <Card style={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--clr-text-3)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</div>
          <div style={{ fontSize: '28px', fontWeight: 600, color: color || 'var(--clr-text)', lineHeight: 1 }}>{value ?? '—'}</div>
          {sub && <div style={{ fontSize: '12px', color: 'var(--clr-text-3)', marginTop: '4px' }}>{sub}</div>}
        </div>
        <span style={{ fontSize: '24px' }}>{icon}</span>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [chart, setChart] = useState([]);
  const [species, setSpecies] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/appointments-chart?days=30'),
      api.get('/dashboard/species'),
      api.get('/dashboard/upcoming-vaccines'),
    ]).then(([s, c, sp, v]) => {
      if (s.status === 'success') setStats(s.data);
      if (c.status === 'success') setChart(c.data);
      if (sp.status === 'success') setSpecies(sp.data);
      if (v.status === 'success') setVaccines(v.data);
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
      <Spinner size={32} />
    </div>
  );

  const chartData = chart.map(d => ({
    ...d,
    fecha: d.date.slice(5), // MM-DD
  }));

  const speciesData = species.map(s => ({
    name: s.species,
    value: s.count,
  }));

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 600 }}>Panel principal</h1>
        <p style={{ color: 'var(--clr-text-3)', fontSize: '13px' }}>
          {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <StatCard label="Turnos hoy" value={stats?.today.appointments} icon="📅" color="var(--clr-brand)" />
        <StatCard label="Pendientes" value={stats?.today.pendingAppointments} icon="⏳" color="var(--clr-warn)" />
        <StatCard label="Mascotas" value={stats?.totals.pets} icon="🐾" />
        <StatCard label="Dueños" value={stats?.totals.owners} icon="👤" />
        <StatCard label="Recordatorios vencidos" value={stats?.totals.overdueReminders} icon="🔔" color={stats?.totals.overdueReminders > 0 ? 'var(--clr-danger)' : undefined} />
        <StatCard label="Nuevas mascotas" value={stats?.totals.newPetsThisMonth} sub="este mes" icon="✨" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <Card style={{ padding: '20px' }}>
          <div style={{ fontWeight: 500, marginBottom: '16px', fontSize: '14px' }}>Turnos — últimos 30 días</div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData}>
                <XAxis dataKey="fecha" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={24} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: '8px', border: '1px solid var(--clr-border)' }} />
                <Bar dataKey="total" fill="var(--clr-brand)" radius={[3, 3, 0, 0]} name="Total" />
                <Bar dataKey="completados" fill="#9FE1CB" radius={[3, 3, 0, 0]} name="Completados" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--clr-text-3)', textAlign: 'center', padding: '40px 0' }}>Sin datos</p>}
        </Card>

        <Card style={{ padding: '20px' }}>
          <div style={{ fontWeight: 500, marginBottom: '16px', fontSize: '14px' }}>Distribución por especie</div>
          {speciesData.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <PieChart width={130} height={130}>
                <Pie data={speciesData} cx={60} cy={60} innerRadius={35} outerRadius={58} dataKey="value" paddingAngle={2}>
                  {speciesData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
              </PieChart>
              <div style={{ flex: 1 }}>
                {speciesData.map((s, i) => (
                  <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontSize: '12px' }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                    <SpeciesIcon species={s.name} size={14} />
                    <span style={{ color: 'var(--clr-text-2)' }}>{s.name}</span>
                    <span style={{ marginLeft: 'auto', fontWeight: 500 }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <p style={{ color: 'var(--clr-text-3)', textAlign: 'center', padding: '40px 0' }}>Sin datos</p>}
        </Card>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        {/* Upcoming appointments */}
        <Card style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span style={{ fontWeight: 500, fontSize: '14px' }}>Próximos turnos</span>
            <button onClick={() => navigate('/appointments')} style={{ fontSize: '12px', color: 'var(--clr-brand)', cursor: 'pointer' }}>Ver todos →</button>
          </div>
          {stats?.upcomingAppointments?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {stats.upcomingAppointments.map(a => (
                <div key={a.id} onClick={() => navigate('/appointments')} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 12px', borderRadius: 'var(--radius-md)',
                  background: 'var(--clr-surface2)', cursor: 'pointer',
                }}>
                  <SpeciesIcon species={a.pet?.species} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, fontSize: '13px', truncateText: true }}>{a.pet?.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--clr-text-3)' }}>Dr. {a.veterinarian?.lastName}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: 500 }}>{format(new Date(a.date), 'dd/MM HH:mm')}</div>
                    <StatusBadge status={a.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : <p style={{ color: 'var(--clr-text-3)', fontSize: '13px', textAlign: 'center', padding: '24px 0' }}>No hay próximos turnos</p>}
        </Card>

        {/* Upcoming vaccines */}
        <Card style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span style={{ fontWeight: 500, fontSize: '14px' }}>Vacunas próximas a vencer</span>
            <span style={{ fontSize: '12px', color: 'var(--clr-text-3)' }}>próximos 30 días</span>
          </div>
          {vaccines.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {vaccines.slice(0, 5).map(v => (
                <div key={v.id} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--clr-warn-bg)',
                }}>
                  <span>💉</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, fontSize: '13px' }}>{v.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--clr-text-3)' }}>
                      {v.medicalRecord?.pet?.name} · {v.medicalRecord?.pet?.owner?.firstName} {v.medicalRecord?.pet?.owner?.lastName}
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--clr-warn)', fontWeight: 500, flexShrink: 0 }}>
                    {format(new Date(v.nextDueDate), 'dd/MM/yy')}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--clr-text-3)', fontSize: '13px', textAlign: 'center', padding: '24px 0' }}>
              ✅ No hay vacunas próximas a vencer
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
