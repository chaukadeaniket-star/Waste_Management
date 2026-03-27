import React from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  return (
    <section className="page page--active" id="home">
      <h2 className="page-title">Welcome</h2>
      <p className="page-subtitle">Welcome to the Smart Municipal Waste Management portal. Sign in to manage pickups, file complaints, and view municipal rules.</p>
      <div className="grid cards">
        <article className="card">
          <div className="card-icon">🔐</div>
          <h3 className="card-title">Sign In</h3>
          <p className="card-text">Access your dashboard and submit requests.</p>
          <button className="btn" onClick={() => navigate('/signin')}>Sign In</button>
        </article>
        <article className="card">
          <div className="card-icon">📝</div>
          <h3 className="card-title">Create Account</h3>
          <p className="card-text">Register a new account to start using the service.</p>
          <button className="btn" onClick={() => navigate('/signup')}>Sign Up</button>
        </article>
      </div>
    </section>
  );
}

export default Home;