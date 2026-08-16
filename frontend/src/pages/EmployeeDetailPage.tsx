import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeeService } from '../services/employeeService';
import type { EmployeeDetail } from '../types';
import { ArrowLeft, Calendar } from 'lucide-react';
import { StatusBadge, formatDate } from '../components/StatusBadge';

export function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [emp, setEmp] = useState<EmployeeDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    employeeService.getById(parseInt(id)).then(setEmp).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!emp) return <div className="empty-state"><p>Funcionário não encontrado.</p></div>;

  return (
    <div>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }} onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Voltar
      </button>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Info Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), #a855f7)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, fontWeight: 700, color: 'white', flexShrink: 0
            }}>
              {emp.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>{emp.name}</h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{emp.role} · {emp.department}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { label: 'Matrícula', value: emp.badge },
              { label: 'E-mail', value: emp.email },
              { label: 'Setor', value: emp.department },
              { label: 'Admissão', value: formatDate(emp.admissionDate) },
            ].map(({ label, value }) => (
              <div key={label}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                  {label}
                </div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{value}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              Situação Atual
            </div>
            <StatusBadge status={emp.status} />
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Total de Solicitações', value: emp.vacationRequests.length, color: 'var(--primary-light)' },
            { label: 'Concluídas', value: emp.vacationRequests.filter(v => v.status === 'Concluded').length, color: 'var(--purple)' },
            { label: 'Pendentes', value: emp.vacationRequests.filter(v => v.status === 'Pending').length, color: 'var(--warning)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Vacation History */}
      <div className="card">
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={18} /> Histórico de Férias
        </div>
        {emp.vacationRequests.length === 0 ? (
          <div className="empty-state" style={{ padding: 24 }}>
            <p>Nenhuma solicitação de férias registrada.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Início</th>
                  <th>Fim</th>
                  <th>Dias</th>
                  <th>Status</th>
                  <th>Criada em</th>
                </tr>
              </thead>
              <tbody>
                {emp.vacationRequests.map(v => (
                  <tr key={v.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/vacations/${v.id}`)}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>#{v.id}</td>
                    <td>{formatDate(v.startDate)}</td>
                    <td>{formatDate(v.endDate)}</td>
                    <td>{v.totalDays}</td>
                    <td><StatusBadge status={v.status} /></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatDate(v.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
