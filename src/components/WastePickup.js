import React, { useState } from 'react';

function WastePickup({ user }) {
  const [formData, setFormData] = useState({ type: '', date: '', notes: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/pickups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          type: formData.type,
          date: formData.date,
          notes: formData.notes,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Your pickup request is saved! You can check status on the Track Status page.');
        setFormData({ type: '', date: '', notes: '' });
      } else {
        alert(data.error || 'Failed to submit pickup request');
      }
    } catch (error) {
      console.error('Pickup submission error:', error);
      alert('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page" id="pickup">
      <h2 className="page-title">Waste Pickup Request</h2>
      <p className="page-subtitle">Fill out the form below to schedule a waste pickup:</p>
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Waste Type</span>
          <select name="type" value={formData.type} onChange={handleChange} required>
            <option value="">-- Select type --</option>
            <option value="organic">Organic</option>
            <option value="recyclable">Recyclable</option>
            <option value="hazardous">Hazardous</option>
            <option value="e-waste">E-waste</option>
          </select>
        </label>

        <label className="field">
          <span>Pickup Date</span>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </label>

        <label className="field">
          <span>Special Instructions (optional)</span>
          <textarea
            rows="4"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add any notes for the pickup crew..."
          ></textarea>
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Request'}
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

export default WastePickup;