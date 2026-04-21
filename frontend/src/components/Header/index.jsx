import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useHistory } from 'react-router-dom';
import { logout } from '../../slices/userSlice';

const Header = () => {
  const { authenticated, profilePicture, name, role } = useSelector(state => state.user);
  const dispatch = useDispatch();
  const history = useHistory();

  const handleLogout = () => {
    dispatch(logout());
    history.push('/');
  };

  return (
    <header className="glass-box" style={{ 
      margin: '20px auto', 
      maxWidth: '1200px', 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      padding: '15px 30px',
      position: 'sticky',
      top: '10px',
      zIndex: 100
    }}>
      <div>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--accent-color)' }}>ReadEase</h1>
        </Link>
      </div>

      <nav style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <Link to="/workspace" style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: 'bold' }}>Workspace</Link>
        {authenticated ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Link to="/profile" style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: 'bold' }}>Profile</Link>
            <Link to="/phonics" style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: 'bold' }}>Phonics</Link>
            
            {(role === 'Admin' || role === 'Educator') && (
              <Link to="/analytics" style={{ textDecoration: 'none', color: '#8b5cf6', fontWeight: 'bold' }}>Educator</Link>
            )}
            {role === 'Admin' && (
              <Link to="/admin" style={{ textDecoration: 'none', color: '#ef4444', fontWeight: 'bold' }}>Admin</Link>
            )}

            <span style={{ fontSize: '1.2rem', color: 'var(--glass-border)' }}>|</span>
            
            {profilePicture && <img src={profilePicture} alt="Profile" style={{ width: '40px', height: '40px', borderRadius: '50%' }} />}
            <span style={{ fontWeight: '500' }}>{name}</span>
            <button className="btn-glass" onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/login" className="btn-glass" style={{ textDecoration: 'none' }}>Login</Link>
            <Link to="/register" className="btn-primary" style={{ textDecoration: 'none' }}>Sign Up</Link>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
