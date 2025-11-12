import React from "react";
import { Nav , Navbar } from 'react-bootstrap';

export default function Navbar1() {
  return (
    <header className="navbar1">
      <div className="logo">MLA App</div>
      <nav>
        <a href="#about">About</a>
        <a href="#features">Features</a>
        <a href="#login">Login</a>
        <a href="#signup" className="signup-btn">Sign Up</a>
      </nav>
    </header>
  );
}