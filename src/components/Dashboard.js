import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Dashboard({ user }) {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [pickups, setPickups] = useState([]);
  const [userState, setUserState] = useState({ name: 'John Doe' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Update user display
    if (user?.name) {
      setUserState({ name: user.name });
    }

    // Fetch pickups if user has id
    const fetchPickups = async () => {
      if (!user?.id) {
        setError('User ID not found. Please log in again.');
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`http://localhost:5000/api/pickups/${user.id}`);
        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }
        const data = await response.json();
        setPickups(data || []);
      } catch (err) {
        console.error('Error fetching pickups:', err);
        setError(`Failed to load pickups: ${err.message}. Make sure the backend server is running.`);
      } finally {
        setLoading(false);
      }
    };

    fetchPickups();
  }, [user]);

  const getPickupStatus = (pickup) => {
    const minutes = Math.floor((Date.now() - pickup.createdAt) / 60000);
    if (minutes < 1) return 'Scheduled';
    if (minutes < 3) return 'In progress';
    return 'Completed';
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'In progress':
        return 'status-badge--in-progress';
      case 'Completed':
        return 'status-badge--completed';
      default:
        return 'status-badge--scheduled';
    }
  };

  const renderStatusList = () => {
    if (!pickups.length) {
      return <p className="text-center">No pickup requests yet. Submit a request from the Waste Pickup page to see status updates.</p>;
    }

    return pickups.map((pickup) => {
      const status = getPickupStatus(pickup);
      const badgeClass = getStatusBadgeClass(status);
      return (
        <div key={pickup.id} className="status-card">
          <h4>{pickup.type} pickup</h4>
          <div className="status-meta">
            <span>Pickup date: <strong>{new Date(pickup.date).toLocaleDateString()}</strong></span>
            <span className={`status-badge ${badgeClass}`}>{status}</span>
          </div>
          <p>{pickup.notes || 'No additional notes provided.'}</p>
        </div>
      );
    });
  };

  return (
    <div>
      {error && (
        <div style={{
          backgroundColor: '#fee',
          color: '#c00',
          padding: '15px',
          borderRadius: '5px',
          marginBottom: '20px',
          border: '1px solid #c00'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading && (
        <div style={{
          backgroundColor: '#eef',
          color: '#00c',
          padding: '15px',
          borderRadius: '5px',
          marginBottom: '20px',
          border: '1px solid #00c'
        }}>
          Loading data...
        </div>
      )}

      {activeSection === 'dashboard' && (
        <section className="page" id="dashboard">
          <h2 className="page-title">Welcome, {user?.name || userState.name || 'User'}</h2>
          {user?.email && (
            <p style={{ color: '#666', marginBottom: '20px' }}>
              Logged in as: <strong>{user.email}</strong>
            </p>
          )}
          <div className="grid cards">
            <article className="card">
              <div className="card-icon">🗑️</div>
              <h3 className="card-title">Waste Pickup Request</h3>
              <p className="card-text">Schedule a pickup for your waste items.</p>
              <Link className="btn" to="/waste-pickup">Go to pickup</Link>
            </article>

            <article className="card">
              <div className="card-icon">⚠️</div>
              <h3 className="card-title">File a Complaint</h3>
              <p className="card-text">Report issues in your area to the municipal team.</p>
              <Link className="btn" to="/complaints">Report issue</Link>
            </article>

            <article className="card">
              <div className="card-icon">📜</div>
              <h3 className="card-title">Municipal Rules</h3>
              <p className="card-text">View the rules and regulations for waste handling.</p>
              <button className="btn" onClick={() => setActiveSection('rules')}>View rules</button>
            </article>

            <article className="card">
              <div className="card-icon">📍</div>
              <h3 className="card-title">Track Status</h3>
              <p className="card-text">See current pickup locations and status updates.</p>
              <button className="btn" onClick={() => setActiveSection('status')}>View status</button>
            </article>
          </div>
        </section>
      )}

      {activeSection === 'status' && (
        <section className="page" id="status">
          <h2 className="page-title">Pickup Status</h2>
          <p className="page-subtitle">Track the progress of your scheduled pickup requests.</p>

          <section className="monitoring">
            <h3 className="monitoring-title">Tracking Map</h3>
            <div className="map map--embed" role="region" aria-label="Map showing pickup locations">
              <iframe
                className="map-iframe"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.8192!2d36.8219!3d1.2921!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMcKwMTcnMzEuNiJOIDM2wrA0OScyMS4wIkU!5e0!3m2!1sen!2sus!4v1630000000000!5m2!1sen!2sus"
              ></iframe>
            </div>
          </section>

          <div className="status-list">
            {renderStatusList()}
          </div>
          <button className="btn" onClick={() => setActiveSection('dashboard')}>Back to Dashboard</button>
        </section>
      )}

      {activeSection === 'rules' && (
        <section className="page" id="rules">
          <h2 className="page-title">Municipal Rules</h2>
          <p className="page-subtitle">Below are the municipal rules and regulations for waste management.</p>
          <ol className="rules-list rules-list--large">
            <li>Debris shall not be thrown on public roads.</li>
            <li>Waste shall be segregated into categories.</li>
            <li>Waste pickup shall be scheduled online.</li>
            <li>Fines will be imposed for violations.</li>
            <li>E-waste shall be disposed of separately.</li>
          </ol>
          <button className="btn" onClick={() => setActiveSection('dashboard')}>Back to Dashboard</button>
        </section>
      )}
    </div>
  );
}

export default Dashboard;