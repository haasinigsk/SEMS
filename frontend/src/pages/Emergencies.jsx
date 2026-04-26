import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { MapPin, Navigation, UserCheck } from 'lucide-react';

// Fix Leaflet default icon paths in React
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
const DefaultIcon = L.icon({
  iconUrl,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons for different statuses
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px ${color};"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const iconMap = {
  Pending: createCustomIcon('#ef4444'),    // Red
  Assigned: createCustomIcon('#f59e0b'),   // Amber
  'En Route': createCustomIcon('#8b5cf6'), // Purple
  'On Site': createCustomIcon('#06b6d4'),  // Cyan
  Resolved: createCustomIcon('#10b981')    // Emerald
};

const Emergencies = () => {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [assigningId, setAssigningId] = useState(null);

  const [priorityFilter, setPriorityFilter] = useState('All');

  const fetchEmergencies = async () => {
    try {
      const res = await api.get('/admin/emergencies?limit=50');
      setEmergencies(res.data.data.emergencies);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmergencies();

    const socket = getSocket();
    if (socket) {
      socket.on('new-emergency', () => fetchEmergencies());
      socket.on('emergency-updated', () => fetchEmergencies());
    }

    return () => {
      if (socket) {
        socket.off('new-emergency');
        socket.off('emergency-updated');
      }
    };
  }, []);

  const handleAssign = async (id) => {
    try {
      setAssigningId(id);
      await api.put(`/admin/emergencies/${id}/assign`);
      fetchEmergencies();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign responder');
    } finally {
      setAssigningId(null);
    }
  };

  const filteredData = emergencies.filter(e => {
    const statusMatch = filter === 'All' || e.status === filter;
    const priorityMatch = priorityFilter === 'All' || e.priority === priorityFilter;
    return statusMatch && priorityMatch;
  });

  // Map Center (Default to NYC where seeds are located)
  const defaultCenter = [40.730610, -73.935242];

  if (loading) return <div style={{ padding: '24px' }}>Loading emergencies...</div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2>Emergencies Map & List</h2>
          <p>Live tracking and assignment of emergency cases</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <select className="filter-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Assigned">Assigned</option>
            <option value="En Route">En Route</option>
            <option value="On Site">On Site</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="glass-card map-container" style={{ marginBottom: '24px' }}>
        <MapContainer center={defaultCenter} zoom={11} scrollWheelZoom={true}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          {filteredData.map(emer => (
            <Marker 
              key={emer._id} 
              position={[emer.location.latitude, emer.location.longitude]}
              icon={iconMap[emer.status] || DefaultIcon}
            >
              <Popup>
                <div style={{ color: 'var(--bg-primary)' }}>
                  <h4 style={{ margin: '0 0 5px 0', fontSize: '14px', fontWeight: 'bold' }}>{emer.type} Emergency</h4>
                  <p style={{ margin: '0 0 5px 0', fontSize: '12px' }}>{emer.description || 'No description'}</p>
                  <p style={{ margin: '0 0 10px 0', fontSize: '12px' }}><strong>Status:</strong> {emer.status}</p>
                  {emer.status === 'Pending' && (
                    <button 
                      onClick={() => handleAssign(emer._id)} 
                      style={{ padding: '4px 8px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                    >
                      Assign Responder
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="glass-card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Location</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Reported By</th>
                <th>Responder</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center' }}>No emergencies found</td></tr>
              ) : (
                filteredData.map(emer => (
                  <tr key={emer._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{emer.type}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(emer.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td>{emer.location.address || `${emer.location.latitude.toFixed(4)}, ${emer.location.longitude.toFixed(4)}`}</td>
                    <td>
                      <span className={`badge badge-${emer.status.replace(/\s+/g, '').toLowerCase()}`}>
                        {emer.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${emer.priority.toLowerCase()}`}>
                        {emer.priority}
                      </span>
                    </td>
                    <td>{emer.userId?.name}</td>
                    <td>{emer.assignedResponder ? emer.assignedResponder.name : <span style={{color: 'var(--text-muted)'}}>None</span>}</td>
                    <td>
                      {emer.status === 'Pending' && (
                        <button 
                          className="btn btn-sm btn-primary" 
                          onClick={() => handleAssign(emer._id)}
                          disabled={assigningId === emer._id}
                        >
                          <Navigation size={14} />
                          Assign
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Emergencies;
