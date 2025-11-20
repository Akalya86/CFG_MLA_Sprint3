import React, { useState } from 'react';
import { Button, Form, Alert } from 'react-bootstrap';
import axios from 'axios';
import { Link } from 'react-router-dom';


const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        username,
        password,
      });

      // Successful login
     if (response.status === 200) {
       onLogin(response.data.username || username);
     }
   } catch (err) {
     if (err.response && err.response.status === 401) {
       // Incorrect password or unauthorized
       setError(err.response.data.message || 'Invalid credentials');
     } else {
       // Network/server error
       console.error('Login error:', err);
       setError('Failed to login. Please try again later.');
     }
   }
 };


  return (
    <div className="login-container">

      <h2>Welcome Back</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleLogin}>
        <Form.Group controlId="formUsername">
          <Form.Label>Username</Form.Label>
          <Form.Control 
            type="text" 
            placeholder="Enter username" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
          />
        </Form.Group>

        <Form.Group controlId="formPassword" style={{ marginTop: '20px' }}>
          <Form.Label>Password</Form.Label>
          <Form.Control 
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
        </Form.Group>

        <Button variant="primary" type="submit" className="login-btn" style={{ marginTop: '25px' }}>
          Login
        </Button>
      </Form>

       <p style={{ marginTop: "25px" }}>
    Don't have an account? <Link to="/signup">Sign up</Link>
</p>
 <p className="mt-3">
    Forgot Password? <Link to="/forgot-password">Forgot Password</Link>
</p>
    </div>
  );
};

export default Login;