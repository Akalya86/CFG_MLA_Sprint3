import React, { useState } from 'react';
import axios from 'axios';
import { Form, Button, Alert } from 'react-bootstrap';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8080/api/auth/forgot-password', { email });
      setMessage(res.data);
    } catch (err) {
      console.error('Reset link error:', err);
      setMessage(err.response?.data || 'Error sending reset link');
    }
  };

  return (
    <div>
      {message && <Alert>{message}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group>
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Form.Group>
        <Button type="submit"style={{ marginTop: '20px' }}>Send Reset Link</Button>
      </Form>
    </div>
  );
};

export default ForgotPassword;