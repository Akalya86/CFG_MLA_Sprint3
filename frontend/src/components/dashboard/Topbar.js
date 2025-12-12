// src/components/dashboard/Topbar.js
import React, { useState } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import './Topbar.css';

const Topbar = ({ currentUser }) => {
  const [showProfileOptions, setShowProfileOptions] = useState(false);

  return (
    <div className="topbar">
      {/* Left: Greeting */}
      <div className="greeting">
        <h2>Hello, <span className="userName">{currentUser}</span></h2>
      </div>

      {/* Right: Notification + Profile */}
      <div className="topbar-right">
        {/* Notification */}
        <button className="icon-btn">
          <BellIcon className="icon" />
        </button>

        {/* Profile Picture */}
        <div className="profile-pic-container" onClick={() => setShowProfileOptions(!showProfileOptions)}>
          <img
            src={`https://via.placeholder.com/100`} // passport-size placeholder
            alt="Profile"
            className="profile-pic"
          />
          {/* Dropdown */}
          {showProfileOptions && (
            <div className="profile-dropdown">
              <button className="dropdown-item">Change Profile Picture</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Topbar;
