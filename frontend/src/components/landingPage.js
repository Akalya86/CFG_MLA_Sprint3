import React from "react";
import Navbar1 from "./navbarheader";
import Quote from "./quote";
import "./landingPage.css";

export default function LandingPage() {
  return (
    <div className="landing-wrapper">

      <Navbar1 />

      {/* Animated App Title */}
      <div className="appTitle fade-in">
        <h1>GROUP-3 MLA FITNESS APP</h1>
      </div>

      {/* Animated Quote Section */}
      <div className="fade-in delay-1">
        <Quote />
      </div>

      {/* Animated Features */}
      <section id="features" className="features fade-in delay-2">
        <h2>App Features</h2>

        <div className="feature-grid">
          <div className="feature-item slide-up delay-3">💪 Track workouts & sports</div>
          <div className="feature-item slide-up delay-4">🥗 Meal & calorie tracking</div>
          <div className="feature-item slide-up delay-5">🚰 Hydration tracker</div>
          <div className="feature-item slide-up delay-6">🧘 Wellness journaling</div>
          <div className="feature-item slide-up delay-7">📍 Jogging route suggestions</div>
          <div className="feature-item slide-up delay-8">📊 Detailed statistics</div>
        </div>
      </section>

    </div>
  );
}
