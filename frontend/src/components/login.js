import React, { useState } from 'react';
import { Button, Form, Alert } from 'react-bootstrap';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { getAuthBaseUrl } from '../services/authBaseUrl';

const AUTH_BASE_URL = getAuthBaseUrl();

const Login = ({ onLogin }) => {
  const navigate = useNavigate(); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${AUTH_BASE_URL}/api/auth/login`,
        {
          username,
          password
        },
        {withCredentials: true} // Include cookies for session management
      );

      if (response.status === 200) {
        // Backend should return { id, username, email }
        const user = response.data;

        const userObj = {
          id: user.id,              // ✅ Mongo _id from backend
          username: user.username,  // ✅ username
          email: user.email         // optional, if backend includes it
        };

        // Store in localStorage so ProfileView can use it later
        localStorage.setItem("currentUser", JSON.stringify(userObj));

        // Pass to parent state/context
        onLogin(userObj);

        // Redirect after login
        navigate('/');
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setError(err.response.data.message || 'Invalid credentials');
      } else {
        console.error('Login error:', err);
        setError('Failed to login. Please try again later.');
      }
    }
  };

  return (
    <>
      <div className="home-link" onClick={() => navigate('/')}>
        🏠 <span>Return Home</span>
      </div>

      <div className="login-container">
        <h2 className="signup-title">Welcome Back</h2>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleLogin} style={{ width: '60%', margin: '0 auto' }}>
          <Form.Group controlId="formUsername" style={{ marginBottom: "25px" }}>
            <Form.Label>Username</Form.Label>
            <Form.Control 
              type="text" 
              placeholder="Enter username" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              style={{ padding: "12px 14px", fontSize: "16px" }}
            />
          </Form.Group>

          <Form.Group controlId="formPassword" style={{ marginBottom: "25px" }}>
            <Form.Label>Password</Form.Label>
            <Form.Control 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              style={{ padding: "12px 14px", fontSize: "16px" }}
            />
          </Form.Group>

          <Button variant="primary" type="submit" className="login-btn" style={{ marginTop: '25px' }}>
            Login
          </Button>
        </Form>

        <p style={{ marginTop: "25px", color:'white' }}>
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>
        <p style={{ marginTop: "25px", color:'white' }}>
          Forgot Password? <Link to="/forgot-password">Forgot Password</Link>
        </p>
      </div>
    </>
  );
};

export default Login;