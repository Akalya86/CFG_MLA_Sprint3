import React, { useState } from 'react';
import { Button, Form, Alert } from 'react-bootstrap';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { getAuthBaseUrl } from '../services/authBaseUrl';

const AUTH_BASE_URL = getAuthBaseUrl();
const Signup = ({ onSignup }) => {
  const navigate = useNavigate();  
  const [formData, setFormData] = useState({
    title: '',
    firstname: '',
    lastname: '',
    gender: '',
    username: '',
    password: '',
    email: ''
  });
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    // ✅ Basic validations
    if (!formData.email.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }
    if (!formData.username || formData.username.trim().length < 3) {
      alert('Username must be at least 3 characters');
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    setError('');

    try {
      const response = await axios.post(`${AUTH_BASE_URL}/api/auth/signup`, formData);

      if (response.status === 200) {
        // Expect backend to return { id, username, email }
        const user = response.data;

        // Fallback if backend only returns a message
        const userObj = {
          id: user.id || Date.now(),
          username: user.username || formData.username,
        };

        onSignup(userObj);
        navigate('/'); // redirect after signup
      } else {
        setError(response.data?.message || JSON.stringify(response.data) || 'Signup failed');
      }
    } catch (error) {
      console.error('Error during registration', error);
      setError(error.response?.data?.message || error.response?.data || 'An error occurred during registration. Please try again.');
    }
  };

  return (
    <>
      <div className="home-link" onClick={() => navigate('/')}>
        🏠 <span>Return Home</span>
      </div>
    
      <div className="login-container1">
        <div className="title-row">
          <h2 className="signup-title">Create an Account</h2>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSignup} style={{ width: '60%', margin: '0 auto' }}>
          {/* Title */}
          <Form.Group controlId="formBasicTitle" style={{ marginBottom: "22px" }}>
            <Form.Label>Title</Form.Label>
            <Form.Control
              as="select"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
            >
              <option value=""> Select Title </option>
              <option value="Mr">Mr.</option>
              <option value="Ms">Ms.</option>
              <option value="Mrs">Mrs.</option>
              <option value="Dr">Dr.</option>
              <option value="Prof">Prefer not to use</option>
            </Form.Control>
          </Form.Group>

          {/* First Name */}
          <Form.Group controlId="formBasicFirstName" style={{ marginBottom: "22px" }}>
            <Form.Label>First Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter first name"
              name="firstname"
              value={formData.firstname}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          {/* Last Name */}
          <Form.Group controlId="formBasicLastName" style={{ marginBottom: "22px" }}>
            <Form.Label>Last Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter last name"
              name="lastname"
              value={formData.lastname}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          {/* Gender */}
          <Form.Group controlId="formBasicGender" style={{ marginBottom: "22px" }}>
            <Form.Label>Gender</Form.Label>
            <Form.Control
              as="select"
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
              required
            >
              <option value=""> Select Gender </option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </Form.Control>
          </Form.Group>

          {/* Username */}
          <Form.Group controlId="formBasicUsername" style={{ marginBottom: "22px" }}>
            <Form.Label>Username</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          {/* Password */}
          <Form.Group controlId="formBasicPassword" style={{ marginBottom: "22px" }}>
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Enter Password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          {/* Email */}
          <Form.Group controlId="formBasicEmail" style={{ marginBottom: "22px" }}>
            <Form.Label>Email address</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          <Button variant="primary" type="submit" className="login-btn" style={{ marginTop: '20px' }}>
            Signup
          </Button>
        </Form>

        <p style={{ marginTop: "25px", color: 'white' }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </>
  );
};

export default Signup;