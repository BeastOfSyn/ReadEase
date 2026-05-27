import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useHistory } from 'react-router-dom';
import { logout } from '../../slices/userSlice';
import './Header.css';

const Header = () => {
  const { authenticated, profilePicture, name, role } = useSelector(state => state.user);
  const dispatch = useDispatch();
  const history = useHistory();

  const handleLogout = () => {
    dispatch(logout());
    history.push('/');
  };

  return (
    <header className="glass-box readease-header">
      <div>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <h1 className="header-logo">ReadEase</h1>
        </Link>
      </div>

      <nav className="header-nav">
        <Link to="/workspace" className="header-link">Workspace</Link>
        {authenticated ? (
          <div className="header-profile-section">
            <Link to="/profile" className="header-link">Profile</Link>
            <Link to="/phonics" className="header-link">Phonics</Link>
            
            {(role === 'Admin' || role === 'Educator') && (
              <Link to="/analytics" className="header-link special">Educator</Link>
            )}
            {role === 'Admin' && (
              <Link to="/admin" className="header-link danger">Admin</Link>
            )}

            <div className="header-divider" />
            
            {profilePicture && <img src={profilePicture} alt="Profile" className="header-profile-img" />}
            <span className="header-profile-name">{name}</span>
            <button className="btn-glass" onClick={handleLogout} style={{ marginLeft: '10px' }}>Logout</button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '15px' }}>
            <Link to="/login" className="btn-glass" style={{ textDecoration: 'none' }}>Login</Link>
            <Link to="/register" className="btn-primary" style={{ textDecoration: 'none' }}>Sign Up</Link>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
