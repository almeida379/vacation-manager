import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, ClipboardList,
  LogOut, Settings
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const profileLabel: Record<string, string> = {
  Admin: 'Administrador',
  Manager: 'Gestor',
  Employee: 'Funcionário',
};

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.employeeName
    ? user.employeeName.split(' ').map(n => n[0]).slice(0, 2).join('')
    : user?.email[0].toUpperCase() ?? '?';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>🏖️ FériasApp</h1>
        <p>Gestão de Férias</p>
      </div>

      <nav className="sidebar-nav">
        <span className="nav-section-label">Principal</span>

        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        {(user?.profile === 'Admin' || user?.profile === 'Manager') && (
          <NavLink to="/employees" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Users size={18} />
            Funcionários
          </NavLink>
        )}

        <NavLink to="/vacations" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <ClipboardList size={18} />
          {user?.profile === 'Employee' ? 'Minhas Férias' : 'Solicitações'}
        </NavLink>

        {user?.profile === 'Employee' && (
          <NavLink to="/my-vacations" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Calendar size={18} />
            Solicitar Férias
          </NavLink>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{initials}</div>
          <div className="user-details">
            <div className="name">{user?.employeeName ?? user?.email}</div>
            <div className="role">{profileLabel[user?.profile ?? ''] ?? user?.profile}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Sair">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
