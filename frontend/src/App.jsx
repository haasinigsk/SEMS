import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Emergencies from './pages/Emergencies';
import Responders from './pages/Responders';
import UserDashboard from './pages/user/UserDashboard';
import UserHistory from './pages/user/UserHistory';
import ResponderDashboard from './pages/responder/ResponderDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const { loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="emergencies" element={<Emergencies />} />
          <Route path="responders" element={<Responders />} />
        </Route>

        {/* Protected User Routes */}
        <Route path="/user" element={<ProtectedRoute allowedRoles={['user']}><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/user/sos" replace />} />
          <Route path="sos" element={<UserDashboard />} />
          <Route path="history" element={<UserHistory />} />
        </Route>

        {/* Protected Responder Routes */}
        <Route path="/responder" element={<ProtectedRoute allowedRoles={['responder']}><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/responder/assignments" replace />} />
          <Route path="assignments" element={<ResponderDashboard />} />
        </Route>
        
        {/* Global redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
