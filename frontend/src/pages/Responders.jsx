import { useState, useEffect } from 'react';
import api from '../services/api';

const Responders = () => {
  const [responders, setResponders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const fetchResponders = async () => {
    try {
      const res = await api.get('/admin/responders');
      setResponders(res.data.data.responders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResponders();
  }, []);

  const filteredData = filter === 'All' ? responders : responders.filter(r => r.role === filter);

  if (loading) return <div style={{ padding: '24px' }}>Loading responders...</div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2>Responders Directory</h2>
          <p>Manage and view availability of all emergency personnel</p>
        </div>
        <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Units</option>
          <option value="Police">Police</option>
          <option value="Medical">Medical</option>
          <option value="Fire">Fire</option>
        </select>
      </div>

      <div className="glass-card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Unit / Role</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Last Known Location</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center' }}>No responders found</td></tr>
              ) : (
                filteredData.map(resp => (
                  <tr key={resp._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{resp.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {resp.userId?.email}
                      </div>
                    </td>
                    <td>{resp.role}</td>
                    <td>{resp.phone || 'N/A'}</td>
                    <td>
                      {resp.availability ? (
                        <span className="badge badge-resolved">Available</span>
                      ) : (
                        <span className="badge badge-pending">On Mission</span>
                      )}
                    </td>
                    <td>
                      {resp.currentLocation.latitude === 0 ? 'Unknown' : 
                      `${resp.currentLocation.latitude.toFixed(4)}, ${resp.currentLocation.longitude.toFixed(4)}`}
                    </td>
                    <td>{new Date(resp.createdAt).toLocaleDateString()}</td>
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

export default Responders;
