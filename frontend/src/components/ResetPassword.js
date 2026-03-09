import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { getAuthBaseUrl } from '../services/authBaseUrl';

const AUTH_BASE_URL = getAuthBaseUrl();

const ResetPassword = () => {
  const navigate = useNavigate();

  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');

  // Extract token from URL query string
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setMessage('Invalid or missing token.');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

   // Check if password is at least 6 digits
  const regex = /^\d{6,}$/;
  if (!regex.test(newPassword)) {
    setMessage('Password must be at least 6 digits.');
    return;
  }

    try {
      const res = await axios.post(`${AUTH_BASE_URL}/api/auth/reset-password`, {
        token,  
        newPassword,
      });
      setMessage(res.data);
      // Redirect to login after short delay
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setMessage(err.response?.data || 'Error resetting password');
    }
  };

  return (
    <div className="login-container">
      <h2>Reset Password</h2>
      {message && <Alert variant="info">{message}</Alert>}
      <Form onSubmit={handleSubmit} style = {{ width: '60%', margin: '0 auto' }}>
        <Form.Group style={{ marginBottom: "22px" }}> 
          <Form.Label>New Password</Form.Label>
          <Form.Control
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            style={{ padding: "12px 14px", fontSize: "16px" }}
          />
        </Form.Group>
        <Form.Group style={{ marginBottom: "22px"}}>
          <Form.Label>Confirm Password</Form.Label>
          <Form.Control
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            style={{ padding: "12px 14px", fontSize: "16px" }}
          />
        </Form.Group>
        <Button type="submit" className="login-btn" style={{ marginTop: '20px' }} >Reset Password</Button>
      </Form>
    </div>
  );
};

export default ResetPassword;