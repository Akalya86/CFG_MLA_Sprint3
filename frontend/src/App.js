import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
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


function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Restore state from localStorage on refresh
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      setIsLoggedIn(true);
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    localStorage.clear();
  };

  const handleLogin = (user) => {
    // user should be { id, username } from backend
    setIsLoggedIn(true);
    setCurrentUser({ id: user.id, username: user.username });
    localStorage.setItem("currentUser", JSON.stringify(user));
  };

  const handleProfileUpdate = (updatedUser) => {
    setCurrentUser(updatedUser);
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));
  };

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