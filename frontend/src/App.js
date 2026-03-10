import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';

import NavbarComponent from './components/navbar';
import TrackExerciseNew from './components/trackExerciseNew';
import Statistics from './components/statistics';
import Footer from './components/footer';
import Login from './components/login';
import Signup from './components/signup';
import Journal from './components/journal';
import LandingPage from './components/landingPage';
import RoutePath from './components/route';
import logo from './img/CFG_logo.png'; 
import background from './img/background.png';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import GoLive from './components/GoLive';
import Dashboard from './components/dashboard/Dashboard';
import FeedbackForm from './components/dashboard/FeedbackForm';
import DashboardLayout from './components/dashboard/DashboardLayout';
import Activities from './components/dashboard/Activities';
import ProfileView from './components/profile/ProfileView';
import ProfileEdit from './components/profile/ProfileEdit';
import Nutrition from "./components/Nutrition";
import { getAuthBaseUrl } from './services/authBaseUrl';
import {
  clearSessionActivityCookie,
  getSessionIdleTimeoutMs,
  hasSessionIdleTimedOut,
  setSessionActivityNow
} from './services/sessionCookie';

const AUTH_BASE_URL = getAuthBaseUrl();
const HEARTBEAT_MIN_INTERVAL_MS = 60 * 1000;


function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const clearClientSession = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    clearSessionActivityCookie();
  };

  const notifyServerLogout = async () => {
    try {
      await axios.post(`${AUTH_BASE_URL}/api/auth/logout`, {}, { withCredentials: true });
    } catch (error) {
      console.warn('Logout request failed:', error?.message || error);
    }
  };

  const handleLogout = async () => {
    clearClientSession();
    await notifyServerLogout();
  };


  // Restore state from secure cookie-backed session on refresh
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      if (hasSessionIdleTimedOut()) {
        clearClientSession();
        await notifyServerLogout();
        return;
      }

      try {
        const response = await axios.get(`${AUTH_BASE_URL}/api/auth/session`, {
          withCredentials: true
        });

        if (!isMounted) {
          return;
        }

        if (response.status === 200 && response.data?.id) {
          const user = {
            id: response.data.id,
            username: response.data.username
          };

          setIsLoggedIn(true);
          setCurrentUser(user);
          setSessionActivityNow();
        } else {
          clearClientSession();
        }
      } catch (_error) {
        if (isMounted) {
          clearClientSession();
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogin = (user) => {
    setIsLoggedIn(true);
    setCurrentUser({ id: user.id, username: user.username });
    setSessionActivityNow();
  };

  const handleProfileUpdate = (updatedUser) => {
    setCurrentUser(updatedUser);
   
  };

  useEffect(() => {
    if (!isLoggedIn) {
      return undefined;
    }

    let lastHeartbeatAt = 0;

    const sendHeartbeat = async () => {
      const now = Date.now();
      if (now - lastHeartbeatAt < HEARTBEAT_MIN_INTERVAL_MS) {
        return;
      }

      lastHeartbeatAt = now;

      try {
        await axios.post(`${AUTH_BASE_URL}/api/auth/session/heartbeat`, {}, { withCredentials: true });
      } catch (error) {
        if (error?.response?.status === 401) {
          await handleLogout();
        }
      }
    };

    const onUserActivity = () => {
      setSessionActivityNow();
      sendHeartbeat();
    };

    const events = ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'];
    events.forEach((eventName) => window.addEventListener(eventName, onUserActivity));

    const idleCheckInterval = window.setInterval(async () => {
      if (hasSessionIdleTimedOut()) {
        await handleLogout();
      }
    }, Math.min(getSessionIdleTimeoutMs(), 60 * 1000));

    return () => {
      events.forEach((eventName) => window.removeEventListener(eventName, onUserActivity));
      window.clearInterval(idleCheckInterval);
    };
  }, [isLoggedIn]);


  return (
    <div className="App">
      <Router>
        {isLoggedIn && <NavbarComponent onLogout={handleLogout} />}

        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={isLoggedIn ? <Navigate to="/dashboard" /> : <LandingPage />}
          />
          <Route
            path="/login"
            element={isLoggedIn ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />}
          />
          <Route
            path="/signup"
            element={isLoggedIn ? <Navigate to="/dashboard" /> : <Signup onSignup={handleLogin} />}
          />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Dashboard layout + nested routes */}
          <Route
            path="/dashboard"
            element={isLoggedIn ? <DashboardLayout currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/" />}
          >
            <Route index element={<Dashboard currentUser={currentUser} />} />
            <Route path="trackExercisenew" element={<TrackExerciseNew currentUser={currentUser} onLogout={handleLogout} />} />
            <Route path="statistics" element={<Statistics currentUser={currentUser} onLogout={handleLogout} />} />
            <Route path="journal" element={<Journal currentUser={currentUser} onLogout={handleLogout} />} />
            <Route path="activities" element={<Activities currentUser={currentUser} onLogout={handleLogout} />} />

            {/* Profile routes inside dashboard only */}
            <Route path="profile/view" element={<ProfileView currentUser={currentUser} />} />
            <Route path="profile/edit" element={<ProfileEdit currentUser={currentUser} />} />
            <Route path="route" element={<RoutePath currentUser={currentUser} onLogout={handleLogout} />} />
            <Route path="go-live" element={<GoLive currentUser={currentUser} onLogout={handleLogout} />} />
            <Route path="nutrition" element={<Nutrition currentUser={currentUser} />} />
            <Route path="feedback" element={<FeedbackForm currentUser={currentUser} />} />
          </Route>
     
        </Routes>

        <Footer />
      </Router>
    </div>
  );
}

export default App;