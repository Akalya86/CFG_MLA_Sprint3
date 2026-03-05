import React, { useState, useEffect } from "react";
import Navbar1 from "./navbarheader";
import Quote from "./quote";
import "./landingPage.css";
import fitlogo from '../img/fitness_nav.png'; 
import logo from '../img/CFG_logo.png'; 
import defaultAvatar from '../img/default_avatar.png';

// Prefer container service name when running in Docker, fall back to localhost for dev
const getAuthBaseUrl = () => {
  if (process.env.REACT_APP_API_BASE_URL) return process.env.REACT_APP_API_BASE_URL;

  const hostname = window.location.hostname;
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return "http://localhost:8080";
  }

  return `${window.location.protocol}//${hostname}:8080`;
};

export default function LandingPage() {
  const [feedbackData, setFeedbackData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const authUrl = getAuthBaseUrl();
        console.log('🔍 Fetching feedback from:', `${authUrl}/api/feedback/all`);
        
        const response = await fetch(`${authUrl}/api/feedback/all`);
        console.log('📡 Feedback response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch feedback: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        console.log('✅ Feedback data received:', data);
        setFeedbackData(data);
      } catch (err) {
        console.error('❌ Error fetching feedback:', err);
        console.error('   Error details:', err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedback();
  }, []);

  return (
    <div className="landing-wrapper">

      <Navbar1 />

      {/* Animated App Title */}
      <div className="appTitle fade-in">
        <div className="logo-row">
          <img src={fitlogo} alt="Healthy icon Logo" id="fitLogo" />
        </div>
        <h1>MLA FITNESS & WELLNESS</h1>
      </div>

      {/* Animated Quote Section */}
      <div className="fade-in delay-1">
        <Quote />
      </div>

      {/* Animated Features */}
      <section id="features" className="features fade-in delay-2">
        <h2>App Features</h2>

        <div className="feature-grid">
          <div className="feature-item slide-up delay-3" style={{position: 'relative'}}>
            🏋️ Track workouts
            <span style={{
              visibility: 'hidden',
              opacity: 0,
              position: 'absolute',
              left: '50%',
              top: '110%',
              transform: 'translateX(-50%)',
              background: 'rgba(40,40,40,0.98)',
              color: '#fff',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '1rem',
              fontWeight: 500,
              boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
              zIndex: 100,
              transition: 'opacity 0.2s',
              pointerEvents: 'none'
            }}
            className="track-tooltip"
            >Log running, cycling, swimming, gym, and skipping activities.</span>
          </div>
          <div className="feature-item slide-up delay-4" style={{position: 'relative'}}>
            🥗 Meal & calorie tracking
            <span style={{
              visibility: 'hidden',
              opacity: 0,
              position: 'absolute',
              left: '50%',
              top: '110%',
              transform: 'translateX(-50%)',
              background: 'rgba(40,40,40,0.98)',
              color: '#fff',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '1rem',
              fontWeight: 500,
              boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
              zIndex: 100,
              transition: 'opacity 0.2s',
              pointerEvents: 'none'
            }}
            className="track-tooltip"
            >Track meals, calories, and nutrition to meet your health goals.</span>
          </div>
          <div className="feature-item slide-up delay-5" style={{position: 'relative'}}>
            💧 Hydration tracker
            <span style={{
              visibility: 'hidden',
              opacity: 0,
              position: 'absolute',
              left: '50%',
              top: '110%',
              transform: 'translateX(-50%)',
              background: 'rgba(40,40,40,0.98)',
              color: '#fff',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '1rem',
              fontWeight: 500,
              boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
              zIndex: 100,
              transition: 'opacity 0.2s',
              pointerEvents: 'none'
            }}
            className="track-tooltip"
            >Monitor your daily water intake and stay hydrated.</span>
          </div>
          <div className="feature-item slide-up delay-6" style={{position: 'relative'}}>
            🧘 Wellness journaling
            <span style={{
              visibility: 'hidden',
              opacity: 0,
              position: 'absolute',
              left: '50%',
              top: '110%',
              transform: 'translateX(-50%)',
              background: 'rgba(40,40,40,0.98)',
              color: '#fff',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '1rem',
              fontWeight: 500,
              boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
              zIndex: 100,
              transition: 'opacity 0.2s',
              pointerEvents: 'none'
            }}
            className="track-tooltip"
            >Reflect on your wellness journey and track your mood and habits.</span>
          </div>
          <div className="feature-item slide-up delay-7" style={{position: 'relative'}}>
            📍 Jogging route suggestions
            <span style={{
              visibility: 'hidden',
              opacity: 0,
              position: 'absolute',
              left: '50%',
              top: '110%',
              transform: 'translateX(-50%)',
              background: 'rgba(40,40,40,0.98)',
              color: '#fff',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '1rem',
              fontWeight: 500,
              boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
              zIndex: 100,
              transition: 'opacity 0.2s',
              pointerEvents: 'none'
            }}
            className="track-tooltip"
            >Discover new jogging routes and stay motivated.</span>
          </div>
          <div className="feature-item slide-up delay-8" style={{position: 'relative'}}>
            📊 Detailed statistics
            <span style={{
              visibility: 'hidden',
              opacity: 0,
              position: 'absolute',
              left: '50%',
              top: '110%',
              transform: 'translateX(-50%)',
              background: 'rgba(40,40,40,0.98)',
              color: '#fff',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '1rem',
              fontWeight: 500,
              boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
              zIndex: 100,
              transition: 'opacity 0.2s',
              pointerEvents: 'none'
            }}
            className="track-tooltip"
            >View your progress and insights with interactive charts and stats.</span>
          </div>
        </div>
      </section>

      {/* User Feedbacks */}
      <section id="feedbacks" className="feedback-section">
        <h2>Happy Users</h2>
        {loading && <div className="feedback-status">Loading feedback...</div>}
        {error && <div className="feedback-status error">Unable to load feedback right now.</div>}
        {!loading && !error && feedbackData.length === 0 && (
          <div className="feedback-status">No feedback available yet.</div>
        )}
        <div className="feedback-grid">
          {feedbackData && feedbackData.map(f => {
            // Get initials from username (e.g., John Davis -> JD)
            let initials = '';
            if (f.username) {
              const parts = f.username.trim().split(' ');
              initials = parts.map(p => p[0]).join('').toUpperCase();
            }
            // Build local avatar path (e.g., ../img/JD.svg)
            let avatarSrc;
            try {
              avatarSrc = require(`../img/${initials}.svg`);
            } catch (e) {
              avatarSrc = defaultAvatar;
            }
            return (
              <div className="feedback-card" key={f.id}>
                <div className="feedback-left">
                  <img
                    className="feedback-avatar"
                    src={avatarSrc}
                    alt={f.username}
                    onError={e => { e.target.onerror = null; e.target.src = defaultAvatar; }}
                  />
                  <div className="feedback-username">{f.username}</div>
                  <div className="feedback-stars">
                    {'★'.repeat(f.stars)}{'☆'.repeat(5 - f.stars)}
                  </div>
                </div>
                <div className="feedback-text">{f.feedback}</div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
