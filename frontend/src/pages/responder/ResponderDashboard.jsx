import { useState, useEffect } from 'react';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { Navigation, MapPin, XCircle, CheckCircle, FileText } from 'lucide-react';

const ResponderDashboard = () => {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState(null);
  const [completionReport, setCompletionReport] = useState('');

  const fetchEmergencies = async () => {
    try {
      const res = await api.get('/responder/emergencies');
      setEmergencies(res.data.data.emergencies);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmergencies();

    const socket = getSocket();
    if (socket) {
      socket.on('assignment', (data) => {
        alert(`New Assignment: ${data.message}`);
        fetchEmergencies();
      });
    }

    return () => {
      if (socket) socket.off('assignment');
    };
  }, []);

  const handleAccept = async (id) => {
    try {
      await api.put(`/responder/emergencies/${id}/accept`);
      fetchEmergencies();
    } catch (error) {
      alert('Failed to accept');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/responder/emergencies/${id}/reject`);
      fetchEmergencies();
    } catch (error) {
      alert('Failed to reject');
    }
  };

  const handleUpdateStatus = async (id, status, report = '') => {
    try {
      const payload = { status };
      if (report) payload.report = report;
      
      await api.put(`/responder/emergencies/${id}/status`, payload);
      fetchEmergencies();
      if (status === 'Resolved') {
        alert('Case Closed. Good job! You are now available for new assignments.');
        setResolvingId(null);
        setCompletionReport('');
      }
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const handleNavigate = (lat, lng) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  if (loading) return <div style={{ padding: '24px' }}>Loading assignments...</div>;

  const activeCases = emergencies.filter(e => e.status !== 'Resolved');

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2>Active Assignments</h2>
          <p>Manage your dispatched emergencies</p>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: '1fr', maxWidth: '800px', margin: '0 auto' }}>
        {activeCases.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No active assignments. Stand by.
          </div>
        ) : (
          activeCases.map(item => (
            <div key={item._id} className="glass-card" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                <div>
                  <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {item.type} Emergency
                    <span className={`badge badge-${item.priority?.toLowerCase() || 'medium'}`} style={{ fontSize: '0.7rem' }}>
                      {item.priority || 'Medium'} Priority
                    </span>
                  </h3>
                  <p style={{ margin: '5px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Reported by {item.userId?.name} ({item.userId?.phone})
                  </p>
                </div>
                <span className={`badge badge-${item.status.replace(/\s+/g, '').toLowerCase()}`}>
                  {item.status}
                </span>
              </div>
              
              <div style={{ backgroundColor: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div>
                    <MapPin size={16} style={{ display: 'inline', marginRight: '5px', color: 'var(--accent-blue)' }} />
                    <span style={{ color: 'var(--text-primary)' }}>{item.location.latitude.toFixed(4)}, {item.location.longitude.toFixed(4)}</span>
                  </div>
                  <button className="btn btn-sm" onClick={() => handleNavigate(item.location.latitude, item.location.longitude)}>
                    <Navigation size={14} style={{ marginRight: '5px' }} /> Navigate
                  </button>
                </div>
                {item.description && <p style={{ margin: '5px 0', fontStyle: 'italic', color: 'var(--text-muted)' }}><strong>Notes:</strong> {item.description}</p>}
                
                {item.media && item.media.length > 0 && (
                  <p style={{ margin: '5px 0', color: 'var(--accent-blue)', fontSize: '0.85rem' }}>
                    📎 {item.media.length} media file(s) attached
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                {item.status === 'Assigned' && (
                  <>
                    <button className="btn btn-primary" style={{ flex: 2 }} onClick={() => handleAccept(item._id)}>
                      <CheckCircle size={16} style={{ marginRight: '8px' }} /> Accept Case
                    </button>
                    <button className="btn" style={{ flex: 1, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', border: '1px solid var(--accent-red)' }} onClick={() => handleReject(item._id)}>
                      <XCircle size={16} style={{ marginRight: '8px' }} /> Reject
                    </button>
                  </>
                )}
                {item.status === 'En Route' && (
                  <button className="btn" style={{ flex: 1, backgroundColor: 'var(--accent-cyan)', color: 'white' }} onClick={() => handleUpdateStatus(item._id, 'On Site')}>
                    <MapPin size={16} style={{ marginRight: '8px' }} /> Arrived On Site
                  </button>
                )}
                {item.status === 'On Site' && resolvingId !== item._id && (
                  <button className="btn" style={{ flex: 1, backgroundColor: 'var(--accent-emerald)', color: 'white' }} onClick={() => setResolvingId(item._id)}>
                    <CheckCircle size={16} style={{ marginRight: '8px' }} /> Resolve & Write Report
                  </button>
                )}
              </div>

              {/* Completion Report UI */}
              {resolvingId === item._id && (
                <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    <FileText size={16} /> Completion Report
                  </label>
                  <textarea 
                    className="input-field" 
                    placeholder="Enter details about the resolution, actions taken, and final outcome..."
                    rows={3}
                    value={completionReport}
                    onChange={(e) => setCompletionReport(e.target.value)}
                    style={{ resize: 'vertical' }}
                  />
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => handleUpdateStatus(item._id, 'Resolved', completionReport)}>
                      Submit & Close Case
                    </button>
                    <button className="btn" style={{ flex: 0.3 }} onClick={() => { setResolvingId(null); setCompletionReport(''); }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ResponderDashboard;
