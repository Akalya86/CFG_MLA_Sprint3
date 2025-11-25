
import React from 'react';
import { Navbar, Nav } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import fitlogo from '../img/fitness_nav.png';
import logo from '../img/CFG_logo.png';

// NOTE: We don't need { onLogout } here anymore if we move logout to the main page
const MinimalNavbarComponent = ({ onLogout }) => {
  // We'll keep navigate and onNavigate for potential future brand link use
  const navigate = useNavigate();

  const handleBrandClick = () => {
    // Navigate to the home/dashboard route when the logo is clicked
    navigate('/trackExercisenew'); 
  };
  

  return (
    // We are changing the container class to something minimal
    <Navbar className="minimal-header dark-blue-header" expand="lg" variant="dark"> 
      
      {/* G3 Logo on the left */}
      <Navbar.Brand onClick={handleBrandClick} style={{cursor: 'pointer'}}>
          <img 
            src={fitlogo} 
            alt="G3 Fitness Logo" 
            className="g3-nav-logo" 
          />
      </Navbar.Brand>

      {/* Placeholder for 'CODE FIRST GIRLS' on the right if needed, or remove completely */}
      <div className="cf-logo-container ms-auto">
              <img 
                src={logo} 
                alt="Code First Girls Logo" 
                className="cfg-nav-logo" 
              />
          </div>

    </Navbar>
  );
};

export default MinimalNavbarComponent;
