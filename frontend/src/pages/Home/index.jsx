import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Home = () => {
  const authenticated = useSelector(state => state.user.authenticated);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      
      {/* Hero Section */}
      <section className="glass-box" style={{ textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
        <h1 style={{ fontSize: '3rem', margin: 0, color: 'var(--accent-color)' }}>
          Welcome to ReadEase
        </h1>
        <p style={{ fontSize: '1.2rem', maxWidth: '600px' }}>
          Experience a beautiful, specialized reading environment built from the ground up for cognitive accessibility and dyslexic support. 
        </p>
        <div style={{ marginTop: '20px' }}>
          {authenticated ? (
            <Link to="/workspace" className="btn-primary" style={{ fontSize: '1.1rem', padding: '15px 30px', textDecoration: 'none' }}>
              Go to Workspace
            </Link>
          ) : (
            <Link to="/register" className="btn-primary" style={{ fontSize: '1.1rem', padding: '15px 30px', textDecoration: 'none' }}>
              Get Started for Free
            </Link>
          )}
        </div>
      </section>

      {/* Feature Grid */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        
        <div className="glass-box" style={{ transition: 'transform 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}>
          <h3 style={{ fontSize: '1.5rem', color: 'var(--accent-color)' }}>Syllable Engine</h3>
          <p>Instantly breaks down complex vocabulary into visual dots and patterns to support decoding.</p>
        </div>

        <div className="glass-box" style={{ transition: 'transform 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}>
          <h3 style={{ fontSize: '1.5rem', color: 'var(--accent-color)' }}>Phonics Highlighting</h3>
          <p>Key phonemes map out tricky letter sounds to prevent reading blockage and friction.</p>
        </div>

        <div className="glass-box" style={{ transition: 'transform 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}>
          <h3 style={{ fontSize: '1.5rem', color: 'var(--accent-color)' }}>Adaptive Vision</h3>
          <p>Tuned contrast, custom glassmorphism, and a reading ruler line ensure distraction-free focus.</p>
        </div>

      </section>

      {/* Footer / CTA Let's Read */}
      <section className="glass-box" style={{ textAlign: 'center', marginTop: '20px' }}>
        <h2>Ready to change how you read?</h2>
        <p>Your workspace is equipped with all the tools you need.</p>
      </section>
      
    </div>
  );
};

export default Home;
