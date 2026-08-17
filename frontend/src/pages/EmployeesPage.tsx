import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeService } from '../services/employeeService';
import type { Employee } from '../types';
import { Plus, Search, Eye, X, Users } from 'lucide-react';
import { StatusBadge, formatDate } from '../components/StatusBadge';
import { useAuthStore } from '../store/authStore';

function CreateEmployeeModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    name: '', badge: '', email: '', role: '', department: '', admissionDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await employeeService.create(form);
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Erro ao cadastrar funcionário.');
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h3>Novo Funcionário</h3>
            <p>Preencha os dados para cadastrar um funcionário</p>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Nome Completo *</label>
              <input className="form-input" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="João Silva" />
            </div>
            <div className="form-group">
              <label className="form-label">Matrícula *</label>
              <input className="form-input" required value={form.badge} onChange={e => set('badge', e.target.value)} placeholder="EMP006" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">E-mail *</label>
            <input className="form-input" required type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="joao@empresa.com" />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Cargo *</label>
              <input className="form-input" required value={form.role} onChange={e => set('role', e.target.value)} placeholder="Desenvolvedor" />
            </div>
            <div className="form-group">
              <label className="form-label">Setor *</label>
              <input className="form-input" required value={form.department} onChange={e => set('department', e.target.value)} placeholder="TI" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Data de Admissão *</label>
            <input className="form-input" required type="date" value={form.admissionDate} onChange={e => set('admissionDate', e.target.value)} />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Cadastrando...' : 'Cadastrar Funcionário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const [emps, depts] = await Promise.all([
        employeeService.getAll({
          search: search || undefined,
          department: department || undefined,
          status: status ? parseInt(status) : undefined,
        }),
        employeeService.getDepartments(),
      ]);
      setEmployees(emps);
      setDepartments(depts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, department, status]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Funcionários</h1>
          <p>{employees.length} funcionário(s) encontrado(s)</p>
        </div>
        {user?.profile === 'Admin' && (
          <button id="new-employee-btn" className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> Novo Funcionário
          </button>
        )}
      </div>

      <div className="filters-bar">
        <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
          <Search size={16} />
          <input
            className="form-input"
            style={{ paddingLeft: 40 }}
            placeholder="Buscar por nome, matrícula ou e-mail..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="form-select" style={{ width: 160 }} value={department} onChange={e => setDepartment(e.target.value)}>
          <option value="">Todos os Setores</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="form-select" style={{ width: 140 }} value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">Todas Situações</option>
          <option value="1">Ativo</option>
          <option value="2">Em Férias</option>
          <option value="3">Inativo</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : employees.length === 0 ? (
          <div className="empty-state"><Users size={40} style={{ opacity: 0.3 }} /><p>Nenhum funcionário encontrado</p></div>
        ) : (
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Funcionário</th>
                  <th>Matrícula</th>
                  <th>Cargo</th>
                  <th>Setor</th>
                  <th>Admissão</th>
                  <th>Situação</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{emp.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{emp.email}</div>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--primary-light)' }}>{emp.badge}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{emp.role}</td>
                    <td>
                      <span style={{ padding: '2px 8px', background: 'var(--bg-card-2)', borderRadius: 4, fontSize: 12 }}>
                        {emp.department}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatDate(emp.admissionDate)}</td>
                    <td><StatusBadge status={emp.status} /></td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm btn-icon"
                        onClick={() => navigate(`/employees/${emp.id}`)}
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

      {showCreate && (
        <CreateEmployeeModal
          onClose={() => setShowCreate(false)}
          onCreated={load}
        />
      )}
    </div>
  );
}
