import React, { useState } from 'react';
import axios from 'axios';
import { Form, Button, Alert } from 'react-bootstrap';
import { getAuthBaseUrl } from '../services/authBaseUrl';

const AUTH_BASE_URL = getAuthBaseUrl();

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${AUTH_BASE_URL}/api/auth/forgot-password`, { email });
      setMessage(res.data);
    } catch (err) {
      console.error('Reset link error:', err);
      setMessage(err.response?.data || 'Error sending reset link');
    }
  };

  return (
    <div className="login-container">

      <h2>Reset Password</h2>

      <h3 style={{ color:'white', padding: '30px' , marginTop: "40px"}}>Please enter your email address:</h3>

      {message && <Alert>{message}</Alert>}
      <Form onSubmit={handleSubmit} style = {{ width: '60%', margin: '0 auto' }}>
        <Form.Group style={{ marginTop: "22px", marginBottom: "22px"}}>
          {/* <Form.Label>Email</Form.Label> */}
          <Form.Control
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Form.Group>
        <Button type="submit" className="login-btn" style={{ marginTop: '25px' }}>Send Reset Link</Button>
      </Form>
    </div>
  );
};

export default ForgotPassword;