import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';
import api from '../services/api';
import { AlertCircle, Clock, ShieldCheck, Activity, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/admin/analytics');
      setStats(res.data.data);
    } catch (error) {
      console.error('Failed to fetch analytics', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    const socket = getSocket();
    if (socket) {
      socket.on('new-emergency', () => fetchAnalytics());
      socket.on('emergency-updated', () => fetchAnalytics());
    }

    return () => {
      if (socket) {
        socket.off('new-emergency');
        socket.off('emergency-updated');
      }
    };
  }, []);

  if (loading || !stats) return <div style={{ padding: '24px' }}>Loading analytics...</div>;

  const typeData = stats.typeBreakdown.map(item => ({ name: item._id, value: item.count }));
  const statusData = stats.statusBreakdown.map(item => ({ name: item._id, value: item.count }));

  // Calculate advanced KPIs
  const resolvedCount = statusData.find(s => s.name === 'Resolved')?.value || 0;
  const resolutionRate = stats.totalEmergencies > 0 ? Math.round((resolvedCount / stats.totalEmergencies) * 100) : 0;
  
  let totalResponseTimeMs = 0;
  let resolvedWithTimes = 0;
  
  if (stats.recentEmergencies) {
    stats.recentEmergencies.forEach(em => {
      if (em.resolvedAt && em.createdAt) {
        totalResponseTimeMs += (new Date(em.resolvedAt).getTime() - new Date(em.createdAt).getTime());
        resolvedWithTimes++;
      }
    });
  }
  const avgResponseMins = resolvedWithTimes > 0 ? Math.round(totalResponseTimeMs / resolvedWithTimes / 60000) : 0;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2>Control Room Dashboard</h2>
          <p>Real-time overview of system activities and emergency responses</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div className="stat-info">
            <h3>Active Emergencies</h3>
            <div className="stat-value" style={{ color: 'var(--accent-red)' }}>{stats.activeEmergencies}</div>
          </div>
          <div className="stat-icon red pulse-alert"><Activity size={24} /></div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-info">
            <h3>Resolution Rate</h3>
            <div className="stat-value" style={{ color: resolutionRate > 80 ? 'var(--accent-emerald)' : 'var(--accent-amber)'}}>{resolutionRate}%</div>
          </div>
          <div className="stat-icon emerald"><ShieldCheck size={24} /></div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-info">
            <h3>Avg Response Time</h3>
            <div className="stat-value">{avgResponseMins > 0 ? `${avgResponseMins}m` : 'N/A'}</div>
          </div>
          <div className="stat-icon amber"><Clock size={24} /></div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-info">
            <h3>Available Units</h3>
            <div className="stat-value" style={{ color: 'var(--accent-blue)' }}>
              {stats.responders.available} <span style={{fontSize: '1rem', color: 'var(--text-muted)'}}>/ {stats.responders.total}</span>
            </div>
          </div>
          <div className="stat-icon blue"><Users size={24} /></div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="glass-card chart-card">
          <h3>Emergencies by Type</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
                <Bar dataKey="value" fill="var(--accent-blue)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card chart-card">
          <h3>Status Breakdown</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
