import React, { useState } from 'react';

function Complaints({ user }) {
  const [formData, setFormData] = useState({ type: '', details: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          type: formData.type,
          details: formData.details,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Thank you! Your complaint has been submitted.');
        setFormData({ type: '', details: '' });
      } else {
        alert(data.error || 'Failed to submit complaint');
      }
    } catch (error) {
      console.error('Complaint submission error:', error);
      alert('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page" id="complaints">
      <h2 className="page-title">File a Complaint</h2>
      <p className="page-subtitle">Fill out the form below to report an issue.</p>
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Complaint Type</span>
          <select name="type" value={formData.type} onChange={handleChange} required>
            <option value="">-- Select type --</option>
            <option value="missed-pickup">Missed pickup</option>
            <option value="overflowing-bin">Overflowing bin</option>
            <option value="illegal-dumping">Illegal dumping</option>
            <option value="other">Other</option>
          </select>
        </label>

        <label className="field">
          <span>Details</span>
          <textarea
            rows="6"
            name="details"
            value={formData.details}
            onChange={handleChange}
            placeholder="Describe the issue in detail..."
            required
          ></textarea>
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Complaint'}
        </button>
      </form>

      <ol className="rules-list">
        <li>Debris shall not be thrown on public roads.</li>
        <li>Waste shall be segregated into categories.</li>
        <li>Waste pickup shall be scheduled online.</li>
      </ol>
    </section>
  );
}

export default Complaints;