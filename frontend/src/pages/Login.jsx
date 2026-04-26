import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, LogIn, UserPlus } from 'lucide-react';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '', role: 'user', responderRole: 'Police'
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated && user) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'user') return <Navigate to="/user/sos" replace />;
    if (user.role === 'responder') return <Navigate to="/responder/assignments" replace />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let userData;
      if (isLogin) {
        userData = await login(formData.email, formData.password);
      } else {
        const payload = { ...formData };
        if (payload.role !== 'responder') delete payload.responderRole;
        userData = await register(payload);
      }

      if (userData.role === 'admin') navigate('/admin/dashboard');
      else if (userData.role === 'user') navigate('/user/sos');
      else if (userData.role === 'responder') navigate('/responder/assignments');
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isLogin ? 'login' : 'register'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="glass-card login-card fade-in" style={{ maxWidth: '450px' }}>
        <div className="login-brand">
          <div className="brand-icon">
            <ShieldAlert color="white" size={28} />
          </div>
          <h2>Control Room</h2>
          <p className="login-subtitle">Safety & Emergency Management System</p>
        </div>

        <div style={{ display: 'flex', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <button 
            style={{ flex: 1, padding: '10px', background: 'none', border: 'none', color: isLogin ? '#3b82f6' : '#94a3b8', borderBottom: isLogin ? '2px solid #3b82f6' : 'none', cursor: 'pointer', fontWeight: isLogin ? 'bold' : 'normal' }}
            onClick={() => { setIsLogin(true); setError(''); }}
          >
            Sign In
          </button>
          <button 
            style={{ flex: 1, padding: '10px', background: 'none', border: 'none', color: !isLogin ? '#3b82f6' : '#94a3b8', borderBottom: !isLogin ? '2px solid #3b82f6' : 'none', cursor: 'pointer', fontWeight: !isLogin ? 'bold' : 'normal' }}
            onClick={() => { setIsLogin(false); setError(''); }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          {!isLogin && (
            <>
              <div className="input-group">
                <label htmlFor="name">Full Name</label>
                <input id="name" type="text" className="input-field" placeholder="John Doe" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label htmlFor="phone">Phone Number</label>
                <input id="phone" type="tel" className="input-field" placeholder="+1-555-0100" value={formData.phone} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label htmlFor="role">Role</label>
                <select id="role" className="input-field" value={formData.role} onChange={handleChange}>
                  <option value="user">Citizen / User</option>
                  <option value="responder">First Responder</option>
                  <option value="admin">Control Room Admin</option>
                </select>
              </div>
              {formData.role === 'responder' && (
                <div className="input-group">
                  <label htmlFor="responderRole">Responder Unit</label>
                  <select id="responderRole" className="input-field" value={formData.responderRole} onChange={handleChange}>
                    <option value="Police">Police</option>
                    <option value="Medical">Medical</option>
                    <option value="Fire">Fire</option>
                  </select>
                </div>
              )}
            </>
          )}

          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input id="email" type="email" className="input-field" placeholder="example@sems.com" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" className="input-field" placeholder="••••••••" value={formData.password} onChange={handleChange} required minLength={6} />
          </div>
          
          <button type="submit" className="btn btn-primary" disabled={isLoading} style={{ marginTop: '10px' }}>
            {isLoading ? 'Processing...' : isLogin ? <><LogIn size={18} /> Sign In</> : <><UserPlus size={18} /> Register</>}
          </button>
        </form>

        {isLogin && (
          <div className="login-footer" style={{ marginTop: '20px' }}>
            Use the <a>seeded accounts</a> to login.
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
