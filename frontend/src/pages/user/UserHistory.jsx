import { useState, useEffect } from 'react';
import api from '../../services/api';

const UserHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/emergencies/my-history');
        setHistory(res.data.data.emergencies);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <div style={{ padding: '24px' }}>Loading history...</div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2>Emergency History</h2>
          <p>Your past SOS reports</p>
        </div>
      </div>

      <div className="glass-card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Status</th>
                <th>Location</th>
                <th>Responder</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>No history found</td></tr>
              ) : (
                history.map(item => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 600 }}>{item.type}</td>
                    <td>
                      <span className={`badge badge-${item.status.replace(/\s+/g, '').toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{item.location.latitude.toFixed(4)}, {item.location.longitude.toFixed(4)}</td>
                    <td>{item.assignedResponder?.name || 'N/A'}</td>
                    <td>{new Date(item.createdAt).toLocaleString()}</td>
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

export default UserHistory;
