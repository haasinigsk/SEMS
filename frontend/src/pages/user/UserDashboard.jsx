import { useState, useEffect } from 'react';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, AlertCircle, Activity, Camera } from 'lucide-react';

const UserDashboard = () => {
  const [type, setType] = useState('Medical');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeSOS, setActiveSOS] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const socket = getSocket();
    if (socket) {
      socket.on('status-update', (data) => {
        if (activeSOS && data.emergencyId === activeSOS._id) {
          setActiveSOS(prev => ({ ...prev, status: data.status }));
          alert(`Status Update: ${data.message}`);
        }
      });
    }
    return () => {
      if (socket) socket.off('status-update');
    };
  }, [activeSOS]);

  const handleSOS = async () => {
    setLoading(true);
    try {
      if (!navigator.geolocation) throw new Error('Geolocation is not supported by your browser');

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const payload = {
              type,
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };

            const res = await api.post('/emergencies', payload);
            setActiveSOS(res.data.data.emergency);
            alert('SOS Sent! Help is on the way. Please stay calm.');
          } catch (apiError) {
            alert('Failed to send SOS: ' + (apiError.response?.data?.message || apiError.message));
          } finally {
            setLoading(false);
          }
        },
        (geoError) => {
          alert('Location access denied or failed. We need your location to send help.');
          setLoading(false);
        }
      );
    } catch (error) {
      alert('Error: ' + error.message);
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeSOS) return;

    const formData = new FormData();
    formData.append('media', file);

    setUploading(true);
    try {
      const res = await api.post(`/emergencies/${activeSOS._id}/media`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setActiveSOS(res.data.data.emergency);
      alert('Media uploaded successfully!');
    } catch (error) {
      alert('Failed to upload media: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
      e.target.value = null; // reset input
    }
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '40px' }}>
      <div className="page-header" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2>Hi, {user?.name}</h2>
        <p>What is your emergency?</p>
      </div>

      <div className="glass-card" style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px' }}>
        <select 
          value={type} 
          onChange={(e) => setType(e.target.value)}
          className="input-field"
          style={{ marginBottom: '30px', textAlign: 'center', cursor: 'pointer' }}
        >
          <option value="Medical">Medical Emergency</option>
          <option value="Fire">Fire</option>
          <option value="Crime">Crime / Police</option>
          <option value="Accident">Accident</option>
          <option value="Disaster">Natural Disaster</option>
          <option value="Other">Other</option>
        </select>

        <button 
          onClick={handleSOS}
          disabled={loading || ['Pending', 'Assigned', 'En Route'].includes(activeSOS?.status)}
          style={{
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            backgroundColor: loading ? '#94a3b8' : 'var(--accent-red)',
            color: 'white',
            fontSize: '48px',
            fontWeight: '900',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: loading ? 'none' : '0 0 40px rgba(239, 68, 68, 0.6)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease'
          }}
        >
          {loading ? <Activity className="spin" size={48} /> : 'SOS'}
        </button>

        <p style={{ marginTop: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Tap to send your live location and alert nearby responders instantly.
        </p>

        {activeSOS && (
          <div style={{ marginTop: '30px', padding: '15px', borderRadius: '8px', backgroundColor: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--accent-blue)', width: '100%', textAlign: 'center' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '5px' }}>Active Emergency Status:</div>
            <div style={{ color: 'var(--accent-blue)', fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '15px' }}>{activeSOS.status}</div>
            
            {/* Media Upload Section */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '10px' }}>Attach photo/video evidence (Optional)</p>
              
              <label className="btn btn-sm" style={{ display: 'flex', width: '100%', justifyContent: 'center', cursor: uploading ? 'not-allowed' : 'pointer', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                {uploading ? <Activity className="spin" size={16} style={{ marginRight: '8px' }} /> : <Camera size={16} style={{ marginRight: '8px' }} />}
                {uploading ? 'Uploading...' : 'Capture / Upload Media'}
                <input 
                  type="file" 
                  accept="image/*,video/*" 
                  onChange={handleFileUpload} 
                  style={{ display: 'none' }} 
                  disabled={uploading}
                />
              </label>

              {activeSOS.media && activeSOS.media.length > 0 && (
                <div style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--accent-emerald)' }}>
                  {activeSOS.media.length} file(s) uploaded successfully.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
