import React, { useState } from "react";
import axios from "axios";
import './Dashboard.css';

export default function FeedbackForm({ currentUser }) {
  const [form, setForm] = useState({ username: currentUser?.username || '', stars: 5, feedback: '' });
  const [message, setMessage] = useState('');

  // Handle star selection
  const handleStarClick = (star) => {
    setForm(prev => ({ ...prev, stars: star }));
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5300';
      // Only send required fields to backend
      const { username, stars, feedback } = form;
      await axios.post(`${baseUrl}/feedback/add`, { username, stars, feedback });
      setMessage('Feedback submitted successfully!');
      setForm({ username: currentUser?.username || '', stars: 5, feedback: '' });
    } catch (err) {
      setMessage('Error submitting feedback.');
    }
  };

  return (
    <div className="feedback-form-panel" style={{
      maxWidth: '420px',
      margin: '40px auto',
      background: '#fff',
      borderRadius: '12px',
      boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
      padding: '32px 28px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      <h2 style={{ textAlign: 'center', marginBottom: '28px', color: '#4DB5F4', fontWeight: 600, fontSize: '2em', letterSpacing: '0.5px' }}>Feedback Form</h2>
      <form onSubmit={handleSubmit} className="feedback-form" style={{ width: '100%' }}>
        <div className="form-group" style={{ marginBottom: '22px', textAlign: 'center' }}>
          <div style={{ fontWeight: 500, fontSize: '1.1em', marginBottom: '8px', color: '#333' }}>Rate your experience</div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px', justifyContent: 'center', alignItems: 'center' }}>
            {[1,2,3,4,5].map(star => (
              <span
                key={star}
                style={{
                  fontSize: '2.2em',
                  cursor: 'pointer',
                  color: star <= form.stars ? '#FFD700' : '#e0e0e0',
                  transition: 'color 0.2s',
                  filter: star <= form.stars ? 'drop-shadow(0 2px 4px #FFD70033)' : 'none',
                }}
                onClick={() => handleStarClick(star)}
                aria-label={`Rate ${star} star`}
                tabIndex={0}
                onKeyPress={e => { if (e.key === 'Enter' || e.key === ' ') handleStarClick(star); }}
              >
                ★
              </span>
            ))}
          </div>
        </div>
        <div className="form-group" style={{ marginBottom: '22px' }}>
          <textarea
            name="feedback"
            value={form.feedback}
            onChange={handleChange}
            required
            placeholder={form.feedback === '' ? 'Feedback' : ''}
            style={{ width: '100%', minHeight: '90px', marginTop: '8px', fontSize: '1em', borderRadius: '6px', border: '1px solid #e0e0e0', padding: '10px', resize: 'vertical', background: '#fafafa' }}
          />
        </div>
        <button type="submit" style={{ width: '100%', marginTop: '8px', background: '#4DB5F4', color: 'white', border: 'none', padding: '12px 0', borderRadius: '6px', fontWeight: 600, fontSize: '1.1em', cursor: 'pointer', boxShadow: '0 2px 8px #4DB5F433' }}>Submit</button>
      </form>
      {message && <div className="feedback-message" style={{ marginTop: '18px', color: message.includes('success') ? '#2ecc40' : '#e74c3c', fontWeight: 600, fontSize: '1em', textAlign: 'center' }}>{message}</div>}
    </div>
  );
}
