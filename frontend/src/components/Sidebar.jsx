import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, AlertTriangle, Users, LogOut, ShieldAlert, History, ShieldCheck } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderNavLinks = () => {
    if (user?.role === 'admin') {
      return (
        <>
          <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            <span>Control Room</span>
          </NavLink>
          <NavLink to="/admin/emergencies" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <AlertTriangle size={18} />
            <span>Emergencies Map</span>
          </NavLink>
          <NavLink to="/admin/responders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Users size={18} />
            <span>Responders</span>
          </NavLink>
        </>
      );
    } else if (user?.role === 'user') {
      return (
        <>
          <NavLink to="/user/sos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <AlertTriangle size={18} />
            <span>SOS Center</span>
          </NavLink>
          <NavLink to="/user/history" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <History size={18} />
            <span>My History</span>
          </NavLink>
        </>
      );
    } else if (user?.role === 'responder') {
      return (
        <>
          <NavLink to="/responder/assignments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <ShieldCheck size={18} />
            <span>My Assignments</span>
          </NavLink>
        </>
      );
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <ShieldAlert color="white" size={20} />
        </div>
        <h1>SEMS</h1>
      </div>

      <nav className="sidebar-nav">
        {renderNavLinks()}
      </nav>

      <div className="sidebar-footer">
        <div style={{ marginBottom: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <div>Logged in as:</div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user?.name}</div>
          <div style={{ fontStyle: 'italic', color: 'var(--accent-blue)', textTransform: 'capitalize' }}>{user?.role}</div>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start' }}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
