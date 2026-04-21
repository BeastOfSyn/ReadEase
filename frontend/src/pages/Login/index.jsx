import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { login } from '../../slices/userSlice';
import { Helmet } from 'react-helmet-async';
import { Link as ReactLink, useHistory } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const history = useHistory();
  const dispatch = useDispatch();

  const onSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    dispatch(login({ email, password })).then(res => {
      setIsSubmitting(false);
      if (res.type === 'user/login/rejected') {
        setError(res?.error?.message ?? 'Please try again.');
      } else if (res.type === 'user/login/fulfilled') {
        const role = res.payload?.role || 'Learner';
        if (role === 'Admin') history.push('/admin');
        else if (role === 'Educator') history.push('/analytics');
        else history.push('/workspace');
      }
    });
  };

  return (
    <>
      <Helmet><title>Login - ReadEase</title></Helmet>
      <div className="glass-box" style={{ maxWidth: '400px', margin: '40px auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h2 style={{ textAlign: 'center', margin: 0, color: 'var(--accent-color)' }}>Welcome back</h2>
        
        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label htmlFor='email' style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email</label>
            <input 
              id='email' 
              type='email' 
              className="input-field" 
              placeholder='Enter your email' 
              value={email}
              onChange={e => setEmail(e.target.value)}
              required 
            />
          </div>
          <div>
            <label htmlFor='password' style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Password</label>
            <input 
              id='password' 
              type='password' 
              className="input-field" 
              placeholder='Enter your password' 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required 
            />
          </div>
          {error && <div style={{ color: 'red', fontSize: '0.9rem' }}>{error}</div>}
          <button type='submit' className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>
        
        <div style={{ textAlign: 'center' }}>
          <span>Don't have an account? </span>
          <ReactLink to='/register' style={{ color: 'var(--accent-color)', fontWeight: 'bold', textDecoration: 'none' }}>Sign up</ReactLink>
        </div>
      </div>
    </>
  );
}

export default Login;
