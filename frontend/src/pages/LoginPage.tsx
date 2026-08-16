import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import { Lock, Mail } from 'lucide-react';

const DEMO_USERS = [
  { role: 'Admin', email: 'admin@empresa.com', password: 'Admin@123', color: '#6366f1' },
  { role: 'Gestor', email: 'gestor@empresa.com', password: 'Gestor@123', color: '#10b981' },
  { role: 'Funcionário', email: 'funcionario@empresa.com', password: 'Func@123', color: '#f59e0b' },
];

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await authService.login(email, password);
      setUser(user);
      navigate('/dashboard');
    } catch {
      setError('E-mail ou senha inválidos. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (u: typeof DEMO_USERS[0]) => {
    setEmail(u.email);
    setPassword(u.password);
    setError('');
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-bg-circle" style={{ width: 600, height: 600, background: '#6366f1', top: -200, left: -200 }} />
        <div className="login-bg-circle" style={{ width: 400, height: 400, background: '#a855f7', bottom: -100, right: -100 }} />
        <div className="login-bg-circle" style={{ width: 300, height: 300, background: '#10b981', top: '40%', right: '30%' }} />
      </div>

      <div className="login-card">
        <div className="login-logo">
          <div className="icon">
            <span style={{ fontSize: 28 }}>🏖️</span>
          </div>
          <h1>FériasApp</h1>
          <p>Sistema de Gestão de Férias</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} id="login-form">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label className="form-label">E-mail</label>
            <div className="search-input-wrapper">
              <Mail size={16} />
              <input
                id="email-input"
                className="form-input"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                style={{ paddingLeft: 40 }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Senha</label>
            <div className="search-input-wrapper">
              <Lock size={16} />
              <input
                id="password-input"
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{ paddingLeft: 40 }}
              />
            </div>
          </div>

          <button
            id="login-btn"
            type="submit"
            className="btn btn-primary w-full"
            disabled={loading}
            style={{ justifyContent: 'center', padding: '12px' }}
          >
            {loading ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : 'Entrar'}
          </button>
        </form>

        <div className="login-demo">
          <h4>Usuários Demo — clique para preencher</h4>
          {DEMO_USERS.map(u => (
            <div key={u.role} className="demo-user" onClick={() => fillDemo(u)}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 13 }}>{u.email}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{u.password}</div>
              </div>
              <span className="role-badge" style={{ background: `${u.color}20`, color: u.color }}>
                {u.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
