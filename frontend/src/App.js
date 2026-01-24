import React from 'react';
import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import NavbarComponent from './components/navbar';
import TrackExercise from './components/trackExercise';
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
import TrackExerciseNew from './components/trackExerciseNew';
import GoLive from './components/GoLive';
import Dashboard from './components/dashboard/Dashboard';
import DashboardLayout from './components/dashboard/DashboardLayout';
import Activities from './components/dashboard/Activities';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser('');
  };

  const handleLogin = (username) => {
    setIsLoggedIn(true);
    setCurrentUser(username);
  };
  
  // const style = {
  //   backgroundImage: `linear-gradient(rgba(5, 5, 5, 0), rgba(219, 211, 211, 0.9)), url(${background})`,
  //   backgroundSize: 'cover',
  //   backgroundPosition: 'center',
  //   backgroundRepeat: "no-repeat",
  //   minHeight: '100vh',
  //   textAlign: 'center', 
  //   //paddingTop: '50px',
  //   boxShadow: "0 4px 20px rgba(22, 19, 19, 0.5)",
  //   // borderRadius: "10px",
  //   // display: "flex",
  // };


  return (
    <div className="App">
      <Router>

        {/* <div className="navbar-header"> 
          <Navbar1 />
        </div> */}

        


        {/* <div className="appTitle">
          <h1>GROUP-3 MLA FITNESS APP</h1>
          <img src={logo} alt="CFG Fitness App Logo" id="appLogo" /> 
        </div> */}

        {/* <div className="quote-section"> 
          <Quote />
        </div> */}


        {isLoggedIn && <NavbarComponent onLogout={handleLogout} />}

        {/* <div className="componentContainer"> */}
          <Routes>
            <Route path="/" element={isLoggedIn ? <Navigate to="/dashboard" /> : <LandingPage />} />

            <Route path="/login" element={isLoggedIn ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/signup" element={isLoggedIn ? <Navigate to="/" /> : <Signup onSignup={(username) => {
              setIsLoggedIn(true);
              setCurrentUser(username);
            }} />} />
            
            <Route path="/dashboard" element={isLoggedIn ? <DashboardLayout currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/" />}>
              <Route index element={<Dashboard />} />
              <Route path="trackExercisenew" element={<TrackExerciseNew currentUser={currentUser} onLogout={handleLogout} />} />
              <Route path="statistics" element={<Statistics currentUser={currentUser} onLogout={handleLogout} />} />
              <Route path="journal" element={<Journal currentUser={currentUser} onLogout={handleLogout} />} />
              <Route path="activities" element={<Activities currentUser={currentUser} onLogout={handleLogout} />} />
            </Route>
            
            <Route path="/route" element={isLoggedIn ? <RoutePath /> : <Navigate to="/" />} />
            <Route path="/go-live" element={isLoggedIn ? <GoLive currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/" />} />
          </Routes>
        {/* </div> */}
        <Footer />
      </Router>
    </div>
  );
}

export default App;
