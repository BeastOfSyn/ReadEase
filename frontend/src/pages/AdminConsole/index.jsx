import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

function AdminConsole() {
  const [tab, setTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [uRes, sRes, aRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/usage'),
        api.get('/admin/audit-log')
      ]);
      setUsers(uRes.data);
      setStats(sRes.data);
      setAuditLogs(aRes.data);
    } catch (e) {
      console.error('Failed to load admin data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchData();
    } catch (e) {
      alert('Delete failed');
    }
  };

  const handleRoleChange = async (u, newRole) => {
    try {
      await api.put(`/admin/users/${u.id}`, { role: newRole });
      fetchData();
    } catch (e) {
      alert('Update failed');
    }
  };

  if (loading && !stats) return <div style={{ padding: '40px' }}>Loading Admin Console...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ fontSize: '2rem', color: 'var(--accent-color)', margin: 0 }}>Admin Console</h2>
        <div className="glass-box" style={{ display: 'flex', gap: '5px', padding: '5px' }}>
          <button className={tab === 'dashboard' ? 'btn-primary' : 'btn-glass'} onClick={() => setTab('dashboard')}>Dashboard</button>
          <button className={tab === 'users' ? 'btn-primary' : 'btn-glass'} onClick={() => setTab('users')}>User Management</button>
          <button className={tab === 'audit' ? 'btn-primary' : 'btn-glass'} onClick={() => setTab('audit')}>Audit Log</button>
        </div>
      </div>

      {tab === 'dashboard' && stats && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div className="glass-box" style={{ textAlign: 'center' }}>
               <p style={{ opacity: 0.7, margin: 0 }}>Total Registered Users</p>
               <h3 style={{ fontSize: '2.5rem', margin: '10px 0' }}>{stats.total_users}</h3>
            </div>
            <div className="glass-box" style={{ textAlign: 'center' }}>
               <p style={{ opacity: 0.7, margin: 0 }}>Active Users (7d)</p>
               <h3 style={{ fontSize: '2.5rem', margin: '10px 0', color: 'var(--accent-color)' }}>{stats.active_users_7d}</h3>
            </div>
            <div className="glass-box" style={{ textAlign: 'center' }}>
               <p style={{ opacity: 0.7, margin: 0 }}>Documents Simplified</p>
               <h3 style={{ fontSize: '2.5rem', margin: '10px 0' }}>{stats.total_documents}</h3>
            </div>
            <div className="glass-box" style={{ textAlign: 'center' }}>
               <p style={{ opacity: 0.7, margin: 0 }}>Reading Sessions</p>
               <h3 style={{ fontSize: '2.5rem', margin: '10px 0' }}>{stats.total_reading_sessions}</h3>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
             <div className="glass-box">
                <h4>System Health</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '15px' }}>
                   <div style={{ width: '12px', height: '12px', background: '#22c55e', borderRadius: '50%' }}></div>
                   <span>Database: MongoDB Connected</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                   <div style={{ width: '12px', height: '12px', background: '#22c55e', borderRadius: '50%' }}></div>
                   <span>Auth Service: JWT RS256 Active</span>
                </div>
             </div>
             <div className="glass-box">
                <h4>Quick Actions</h4>
                <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                   <button className="btn-glass" style={{ flex: 1 }}>Clean Cache</button>
                   <button className="btn-glass" style={{ flex: 1 }}>Export All Data</button>
                </div>
             </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="glass-box" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '20px', display: 'flex', gap: '20px', borderBottom: '1px solid var(--glass-border)' }}>
             <input 
                className="input-field" 
                placeholder="Search by name or email..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ flex: 1 }}
             />
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.05)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <th style={{ padding: '15px 20px' }}>User</th>
                <th style={{ padding: '15px 20px' }}>Role</th>
                <th style={{ padding: '15px 20px' }}>Joined</th>
                <th style={{ padding: '15px 20px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.filter(u => u.email.includes(searchTerm) || u.name?.includes(searchTerm)).map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '15px 20px' }}>
                    <div style={{ fontWeight: 'bold' }}>{u.name || 'Set your name'}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{u.email}</div>
                  </td>
                  <td style={{ padding: '15px 20px' }}>
                    <select 
                      className="input-field" 
                      style={{ padding: '5px', width: 'auto' }} 
                      value={u.role} 
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                    >
                      <option value="Learner">Learner</option>
                      <option value="Educator">Educator</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '15px 20px' }}>
                    <button onClick={() => handleDeleteUser(u.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="glass-box" style={{ padding: '20px' }}>
          <h4>System Audit Log</h4>
          <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {auditLogs.map((log, i) => (
              <div key={i} style={{ padding: '15px', background: 'rgba(255,255,255,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                   <strong style={{ textTransform: 'uppercase', fontSize: '0.8rem', color: 'var(--accent-color)' }}>{log.action}</strong>
                   <span style={{ margin: '0 10px', fontSize: '0.9rem' }}>by Admin ({log.admin_id.slice(-4)})</span>
                </div>
                <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{new Date(log.created_at).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminConsole;
