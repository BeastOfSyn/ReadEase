import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { authenticate } from '../../slices/userSlice';
import { api } from '../../services/api';

const CAPACITY_COLOR = {
  beginner: 'pink',
  developing: 'yellow',
  proficient: 'green',
  advanced: 'blue'
};

const DYSLEXIA_LABELS = {
  phonological: 'Phonological',
  surface: 'Surface',
  rapid_naming: 'Rapid Naming',
  double_deficit: 'Double Deficit',
  unspecified: 'Unspecified'
};

function Profile() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.user);
  
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('settings'); // 'settings' or 'activity'
  const [sessions, setSessions] = useState([]);

  const fetchProfile = async () => {
    try {
      const [pRes, sRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/analytics/recent')
      ]);
      setProfile(pRes.data);
      setForm(pRes.data);
      setSessions(sRes.data);
    } catch (e) {
      console.error('Failed to load profile/activity', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/auth/profile', form);
      await fetchProfile();
      dispatch(authenticate()); 
      setEditing(false);
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-color)' }}>Loading details...</p>
      </div>
    );
  }

  if (!profile) return <div>Failed to load profile.</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '25px' }}>
        <div>
           <h2 style={{ margin: 0, fontSize: '2.4rem', color: 'var(--accent-color)' }}>Learning Dashboard</h2>
           <p style={{ margin: 0, opacity: 0.7 }}>Personalize your reading experience and track progress.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={view === 'settings' ? 'btn-primary' : 'btn-glass'} 
            onClick={() => setView('settings')}
            style={{ padding: '8px 20px' }}
          >
            Settings
          </button>
          <button 
            className={view === 'activity' ? 'btn-primary' : 'btn-glass'} 
            onClick={() => setView('activity')}
            style={{ padding: '8px 20px' }}
          >
            Activity
          </button>
        </div>
      </div>

      {/* Header Card */}
      <div className="glass-box" style={{ display: 'flex', gap: '25px', alignItems: 'center', flexWrap: 'wrap', padding: '30px', marginBottom: '30px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '150px', height: '150px', background: 'var(--accent-color)', opacity: 0.05, borderRadius: '50%' }}></div>
        
        <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(45deg, var(--accent-color), #818cf8)', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '2.5rem', fontWeight: 'bold', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}>
          {profile.name ? profile.name.charAt(0).toUpperCase() : profile.email.charAt(0).toUpperCase()}
        </div>
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {editing ? (
            <input 
              className="input-field" 
              value={form.name || ''} 
              onChange={e => setForm({ ...form, name: e.target.value })} 
              placeholder="Your name" 
              style={{ fontWeight: 'bold', fontSize: '1.4rem', background: 'rgba(255,255,255,0.2)' }}
            />
          ) : (
            <h3 style={{ margin: 0, fontSize: '1.8rem' }}>{profile.name || 'Set your name'}</h3>
          )}
          <span style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>{profile.email}</span>
          
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <span style={{ padding: '5px 15px', background: 'var(--accent-color)', color: '#fff', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}>
              {profile.role}
            </span>
            <span style={{ padding: '5px 15px', background: 'rgba(255,255,255,0.2)', color: 'var(--text-primary)', border: '1px solid var(--glass-border)', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}>
              Grade {profile.grade || 5}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {editing ? (
            <>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
              <button className="btn-glass" onClick={() => { setEditing(false); setForm(profile); }}>Cancel</button>
            </>
          ) : (
            <button className="btn-glass" onClick={() => setEditing(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.2rem' }}>✎</span> Edit Profile
            </button>
          )}
        </div>
      </div>

      {view === 'settings' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px' }}>
          {/* Learning Profile */}
          <div className="glass-box" style={{ padding: '25px' }}>
            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.5rem' }}>🎓</span> Learning Profile
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Dyslexia Type</label>
                {editing ? (
                  <select className="input-field" value={form.dyslexia_type || 'unspecified'} onChange={e => setForm({ ...form, dyslexia_type: e.target.value })}>
                    {Object.keys(DYSLEXIA_LABELS).map(k => <option key={k} value={k}>{DYSLEXIA_LABELS[k]}</option>)}
                  </select>
                ) : (
                  <div style={{ padding: '10px 15px', background: 'rgba(var(--accent-color-rgb), 0.1)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                    {DYSLEXIA_LABELS[profile.dyslexia_type] || 'Unspecified'}
                  </div>
                )}
              </div>

              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Grade Level</label>
                {editing ? (
                  <input type="number" className="input-field" value={form.grade || 5} min={1} max={12} onChange={e => setForm({ ...form, grade: parseInt(e.target.value) })} />
                ) : (
                  <div style={{ padding: '10px 15px', background: 'rgba(var(--accent-color-rgb), 0.1)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                    Grade {profile.grade || 5}
                  </div>
                )}
              </div>

              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Learning Capacity</label>
                {editing ? (
                  <select className="input-field" value={form.learning_capacity || 'developing'} onChange={e => setForm({ ...form, learning_capacity: e.target.value })}>
                    <option value="beginner">Beginner</option>
                    <option value="developing">Developing</option>
                    <option value="proficient">Proficient</option>
                    <option value="advanced">Advanced</option>
                  </select>
                ) : (
                  <div style={{ padding: '10px 15px', background: `var(--highlight-${CAPACITY_COLOR[profile.learning_capacity] || 'pink'})`, color: '#fff', borderRadius: '8px', textTransform: 'capitalize', fontWeight: 'bold', textAlign: 'center' }}>
                    {profile.learning_capacity}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Goals & Targets */}
          <div className="glass-box" style={{ padding: '25px' }}>
            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.5rem' }}>🎯</span> Weekly Goals
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Documents to Read</label>
                {editing ? (
                  <input type="number" className="input-field" value={form.weekly_goal_docs || 3} min={1} onChange={e => setForm({ ...form, weekly_goal_docs: parseInt(e.target.value) })} />
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{profile.weekly_goal_docs || 3} docs / week</span>
                    <div style={{ width: '100px', height: '8px', background: 'rgba(0,0,0,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, (profile.total_documents_read / (profile.weekly_goal_docs || 1)) * 100)}%`, height: '100%', background: 'var(--accent-color)' }}></div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Target WPM</label>
                {editing ? (
                  <input type="number" className="input-field" value={form.weekly_goal_wpm || 100} min={10} onChange={e => setForm({ ...form, weekly_goal_wpm: parseInt(e.target.value) })} />
                ) : (
                  <div style={{ padding: '10px 15px', background: 'rgba(0,0,0,0.05)', borderRadius: '8px', border: '1px dashed var(--glass-border)' }}>
                    Aiming for <strong>{profile.weekly_goal_wpm || 100} WPM</strong>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Accessibility & Voice */}
          <div className="glass-box" style={{ padding: '25px', gridColumn: 'span 1' }}>
             <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.5rem' }}>🔊</span> Voice & Visuals
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
               <div>
                  <label style={{ fontSize: '0.8rem', opacity: 0.7 }}>Preferred Font</label>
                  {editing ? (
                    <select className="input-field" value={form.preferred_font || 'OpenDyslexic'} onChange={e => setForm({ ...form, preferred_font: e.target.value })}>
                      <option value="OpenDyslexic">OpenDyslexic</option>
                      <option value="Arial">Arial</option>
                      <option value="Inter">Inter</option>
                    </select>
                  ) : <p>{profile.preferred_font}</p>}
               </div>
               <div>
                  <label style={{ fontSize: '0.8rem', opacity: 0.7 }}>TTS Voice</label>
                  {editing ? (
                    <select className="input-field" value={form.tts_voice || 'female'} onChange={e => setForm({ ...form, tts_voice: e.target.value })}>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                    </select>
                  ) : <p style={{ textTransform: 'capitalize' }}>{profile.tts_voice}</p>}
               </div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Stats Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div className="glass-box" style={{ textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.7 }}>Total Read</p>
              <h4 style={{ margin: '5px 0', fontSize: '1.8rem' }}>{profile.total_documents_read}</h4>
            </div>
            <div className="glass-box" style={{ textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.7 }}>Current Streak</p>
              <h4 style={{ margin: '5px 0', fontSize: '1.8rem' }}>{profile.streak_days} Days</h4>
            </div>
            <div className="glass-box" style={{ textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.7 }}>Avg. Speed</p>
              <h4 style={{ margin: '5px 0', fontSize: '1.8rem' }}>{profile.reading_speed_wpm || '--'} <span style={{ fontSize: '0.9rem' }}>WPM</span></h4>
            </div>
          </div>

          <div className="glass-box">
             <h3 style={{ marginBottom: '20px' }}>Recent Reading Sessions</h3>
             {sessions.length > 0 ? (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                 {sessions.map(s => (
                   <div key={s.id} style={{ padding: '15px', background: 'rgba(255,255,255,0.2)', border: '1px solid var(--glass-border)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                         <div style={{ fontWeight: 'bold' }}>{s.document_name}</div>
                         <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{new Date(s.created_at).toLocaleDateString()} • {s.word_count} words</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                         <div style={{ color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1.2rem' }}>{s.wpm}</div>
                         <div style={{ fontSize: '0.7rem', opacity: 0.7 }}>WPM</div>
                      </div>
                   </div>
                 ))}
               </div>
             ) : (
               <div style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>
                  <p>No reading sessions found yet.</p>
                  <p style={{ fontSize: '0.8rem' }}>Start reading in the workspace to track your progress!</p>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
