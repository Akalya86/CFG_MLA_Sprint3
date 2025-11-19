import React from "react";

export default function Navbar1() {
  return (
    <header className="navbar1">
      <div class="logo"></div>
     
      <nav>
        {/* <a href="#about" className="login-btn">About</a>
        <a href="#features" className="login-btn">Features</a> */}
        <a href="/login" className="login-btn">Login</a>
        <a href="/signup" className="signup-btn">Sign Up</a>
      </nav>
    </header>
  );
}