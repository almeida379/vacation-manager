import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import type { Dashboard } from '../types';
import {
  Users, Umbrella, Clock, CalendarDays, UserCheck
} from 'lucide-react';
import { StatusBadge, formatDate } from '../components/StatusBadge';

export function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    dashboardService.get().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading-center"><div className="spinner" /></div>
  );

  if (!data) return null;

  const stats = [
    { label: 'Funcionários Ativos', value: data.totalActiveEmployees, icon: <Users size={24} />, color: 'success' },
    { label: 'Em Férias', value: data.employeesOnVacation, icon: <Umbrella size={24} />, color: 'info' },
    { label: 'Solicitações Pendentes', value: data.pendingRequests, icon: <Clock size={24} />, color: 'warning' },
    { label: 'Férias nos próximos 30 dias', value: data.vacationsStartingIn30Days, icon: <CalendarDays size={24} />, color: 'primary' },
    { label: 'Retornos em 7 dias', value: data.employeesReturningIn7Days, icon: <UserCheck size={24} />, color: 'purple' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral do sistema de gestão de férias</p>
        </div>
      </div>

      <div className="stat-grid">
        {stats.map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Pending */}
        <div className="card">
          <div className="card-title">⏳ Solicitações Pendentes</div>
          {data.pendingVacations.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              <p>Nenhuma solicitação pendente</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.pendingVacations.map(v => (
                <div key={v.id}
                  className="flex items-center justify-between gap-2"
                  style={{ padding: '10px 14px', background: 'var(--bg-card-2)', borderRadius: 8, cursor: 'pointer', border: '1px solid var(--border)' }}
                  onClick={() => navigate(`/vacations/${v.id}`)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{v.employeeName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {formatDate(v.startDate)} → {formatDate(v.endDate)} · {v.totalDays} dias
                    </div>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* In Progress */}
        <div className="card">
          <div className="card-title">🏖️ Em Andamento</div>
          {data.inProgressVacations.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              <p>Nenhum funcionário em férias</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.inProgressVacations.map(v => (
                <div key={v.id}
                  style={{ padding: '10px 14px', background: 'var(--bg-card-2)', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer' }}
                  onClick={() => navigate(`/vacations/${v.id}`)}
                >
                  <div className="flex items-center justify-between">
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{v.employeeName}</div>
                    {v.daysRemaining !== null && (
                      <span style={{ fontSize: 12, color: 'var(--info)', fontWeight: 600 }}>
                        {v.daysRemaining}d restantes
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    Retorno: {formatDate(v.endDate)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming */}
      {data.upcomingVacations.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-title">📅 Próximas Férias (30 dias)</div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Funcionário</th>
                  <th>Setor</th>
                  <th>Início</th>
                  <th>Fim</th>
                  <th>Dias</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.upcomingVacations.map(v => (
                  <tr key={v.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/vacations/${v.id}`)}>
                    <td style={{ fontWeight: 500 }}>{v.employeeName}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{v.employeeDepartment}</td>
                    <td>{formatDate(v.startDate)}</td>
                    <td>{formatDate(v.endDate)}</td>
                    <td>{v.totalDays}</td>
                    <td><StatusBadge status={v.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
