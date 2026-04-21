import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { register as apiRegister } from '../../slices/userSlice';
import { Helmet } from 'react-helmet-async';
import { Link as ReactLink, useHistory } from 'react-router-dom';

function Register() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const history = useHistory();
  const dispatch = useDispatch();

  const onSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    
    dispatch(apiRegister({ email, password, name: name || null })).then(res => {
      setIsSubmitting(false);
      if (res.type === 'user/register/rejected') {
        setError(res?.error?.message ?? 'Please try again');
      } else if (res.type === 'user/register/fulfilled') {
        const role = res.payload?.role || 'Learner';
        if (role === 'Admin') history.push('/admin');
        else if (role === 'Educator') history.push('/analytics');
        else history.push('/workspace');
      }
    });
  };

  return (
    <>
      <Helmet><title>Register - ReadEase</title></Helmet>
      <div className="glass-box" style={{ maxWidth: '400px', margin: '40px auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h2 style={{ textAlign: 'center', margin: 0, color: 'var(--accent-color)' }}>Create your account</h2>
        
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
            <label htmlFor='name' style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Name (optional)</label>
            <input 
              id='name' 
              type='text' 
              className="input-field" 
              placeholder='Enter your name' 
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor='password' style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Password</label>
            <input 
              id='password' 
              type='password' 
              className="input-field" 
              placeholder='Enter your password (min 8 char)' 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required 
            />
          </div>
          <div>
            <label htmlFor='confirmPassword' style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Confirm Password</label>
            <input 
              id='confirmPassword' 
              type='password' 
              className="input-field" 
              placeholder='Confirm your password' 
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required 
            />
          </div>
          {error && <div style={{ color: 'red', fontSize: '0.9rem' }}>{error}</div>}
          <button type='submit' className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Signing up...' : 'Sign up'}
          </button>
        </form>
        
        <div style={{ textAlign: 'center' }}>
          <span>Already have an account? </span>
          <ReactLink to='/login' style={{ color: 'var(--accent-color)', fontWeight: 'bold', textDecoration: 'none' }}>Log in</ReactLink>
        </div>
      </div>
    </>
  );
}

export default Register;
