import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { vacationService } from '../services/vacationService';
import type { VacationRequest } from '../types';
import { Eye, Search } from 'lucide-react';
import { StatusBadge, formatDate } from '../components/StatusBadge';
import { useAuthStore } from '../store/authStore';

const STATUS_OPTIONS = [
  { value: '', label: 'Todos os Status' },
  { value: '1', label: 'Pendente' },
  { value: '2', label: 'Aprovada' },
  { value: '3', label: 'Em Andamento' },
  { value: '4', label: 'Concluída' },
  { value: '5', label: 'Rejeitada' },
  { value: '6', label: 'Cancelada' },
];

export function VacationsPage() {
  const [vacations, setVacations] = useState<VacationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const params: any = { status: status ? parseInt(status) : undefined };
      // Employees see only their own
      if (user?.profile === 'Employee' && user.employeeId) {
        params.employeeId = user.employeeId;
      }
      const data = await vacationService.getAll(params);
      setVacations(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [status]);

  const filtered = search
    ? vacations.filter(v =>
        v.employeeName.toLowerCase().includes(search.toLowerCase()) ||
        v.employeeDepartment.toLowerCase().includes(search.toLowerCase())
      )
    : vacations;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{user?.profile === 'Employee' ? 'Minhas Férias' : 'Solicitações de Férias'}</h1>
          <p>{filtered.length} solicitação(ões) encontrada(s)</p>
        </div>
      </div>

      <div className="filters-bar">
        {user?.profile !== 'Employee' && (
          <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
            <Search size={16} />
            <input
              className="form-input"
              style={{ paddingLeft: 40 }}
              placeholder="Buscar por funcionário ou setor..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        )}
        <select className="form-select" style={{ width: 180 }} value={status} onChange={e => setStatus(e.target.value)}>
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma solicitação encontrada</p>
          </div>
        ) : (
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  {user?.profile !== 'Employee' && <th>Funcionário</th>}
                  {user?.profile !== 'Employee' && <th>Setor</th>}
                  <th>Início</th>
                  <th>Fim</th>
                  <th>Dias</th>
                  <th>Situação</th>
                  <th>Criada em</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(v => (
                  <tr key={v.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>#{v.id}</td>
                    {user?.profile !== 'Employee' && (
                      <>
                        <td>
                          <div style={{ fontWeight: 600 }}>{v.employeeName}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v.employeeRole}</div>
                        </td>
                        <td>
                          <span style={{ padding: '2px 8px', background: 'var(--bg-card-2)', borderRadius: 4, fontSize: 12 }}>
                            {v.employeeDepartment}
                          </span>
                        </td>
                      </>
                    )}
                    <td>{formatDate(v.startDate)}</td>
                    <td>{formatDate(v.endDate)}</td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--primary-light)' }}>{v.totalDays}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <StatusBadge status={v.status} />
                        {v.status === 'InProgress' && v.daysRemaining !== null && (
                          <span style={{ fontSize: 11, color: 'var(--info)' }}>{v.daysRemaining}d</span>
                        )}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatDate(v.createdAt)}</td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm btn-icon"
                        onClick={() => navigate(`/vacations/${v.id}`)}
                        title="Ver detalhes"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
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
