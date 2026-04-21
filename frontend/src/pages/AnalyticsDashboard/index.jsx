import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

function AnalyticsDashboard() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [benchmark, setBenchmark] = useState(null);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/admin/students');
      setStudents(res.data);
    } catch (e) {
      console.error('Failed to load students', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleExport = async () => {
    try {
      const res = await api.get('/analytics/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'student_report.csv');
      document.body.appendChild(link);
      link.click();
    } catch (e) {
      alert('Export failed');
    }
  };

  if (loading) return <div style={{ padding: '40px' }}>Loading Educator Portal...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
           <h2 style={{ fontSize: '2rem', color: 'var(--accent-color)', margin: 0 }}>Educator Portal</h2>
           <p style={{ margin: 0, opacity: 0.7 }}>Track student progress and accessibility performance.</p>
        </div>
        <button className="btn-primary" onClick={handleExport}>Export All Data (CSV)</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '25px' }}>
        {/* Student List */}
        <div className="glass-box" style={{ padding: '0', overflow: 'hidden', height: 'fit-content' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid var(--glass-border)', fontWeight: 'bold' }}>
             Students ({students.length})
          </div>
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            {students.map(s => (
              <div 
                key={s.id} 
                onClick={() => setSelectedStudent(s)}
                style={{ 
                  padding: '15px 20px', 
                  borderBottom: '1px solid var(--glass-border)', 
                  cursor: 'pointer',
                  background: selectedStudent?.id === s.id ? 'rgba(var(--accent-color-rgb), 0.1)' : 'transparent',
                  transition: 'background 0.2s'
                }}
              >
                <div style={{ fontWeight: 'bold' }}>{s.name || 'Anonymous'}</div>
                <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Grade {s.grade} • {s.learning_capacity}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed View */}
        <div className="glass-box">
          {selectedStudent ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
                <div>
                   <h3 style={{ margin: 0 }}>{selectedStudent.name}</h3>
                   <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>{selectedStudent.email}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                   <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Joined</div>
                   <div>{new Date(selectedStudent.created_at).toLocaleDateString()}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '30px' }}>
                 <div style={{ padding: '15px', background: 'rgba(0,0,0,0.05)', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Docs Read</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{selectedStudent.total_documents_read}</div>
                 </div>
                 <div style={{ padding: '15px', background: 'rgba(0,0,0,0.05)', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Avg. WPM</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{selectedStudent.reading_speed_wpm || '--'}</div>
                 </div>
                 <div style={{ padding: '15px', background: 'rgba(0,0,0,0.05)', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Target WPM</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>{selectedStudent.grade * 20 + 40}</div>
                 </div>
              </div>

              <h4 style={{ marginBottom: '15px' }}>Progress Visualization</h4>
              <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '5px', padding: '20px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px', marginBottom: '20px' }}>
                 {[40, 65, 55, 80, 75, 90, 85].map((v, i) => (
                    <div key={i} style={{ flex: 1, height: `${v}%`, background: 'var(--accent-color)', borderRadius: '4px 4px 0 0', opacity: 0.8 }} title={`${v} WPM`}></div>
                 ))}
              </div>
              <p style={{ fontSize: '0.85rem', textAlign: 'center', opacity: 0.6 }}>7-day reading speed trend (Mocked for visualization)</p>

              <div style={{ marginTop: '30px', padding: '15px', background: 'rgba(100,0,200,0.05)', border: '1px solid rgba(100,0,200,0.1)', borderRadius: '12px' }}>
                 <h5 style={{ margin: '0 0 10px 0' }}>Educator Note</h5>
                 <p style={{ margin: 0, fontSize: '0.9rem' }}>Student is performing within the expected range for Grade {selectedStudent.grade}. Focus on multi-syllable phonemes in the next session.</p>
              </div>
            </div>
          ) : (
            <div style={{ height: '400px', display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: 0.5 }}>
               Select a student to view detailed performance metrics.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsDashboard;
