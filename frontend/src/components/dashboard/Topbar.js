// src/components/dashboard/Topbar.js
import React, { useState, useRef } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import './Topbar.css';

const Topbar = ({ currentUser }) => {
  const [showProfileOptions, setShowProfileOptions] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState("https://via.placeholder.com/100?text=User");
  const fileInputRef = useRef(null);

  const avatars = [
    // Man
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ManAva1&backgroundColor=ffb3ba",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ManAva2&backgroundColor=bae1ff",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ManAva3&backgroundColor=ffc9de",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ManAva4&backgroundColor=a3d5a3",
    // Woman
    "https://api.dicebear.com/7.x/avataaars/svg?seed=WomanAva1&backgroundColor=ffffba",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=WomanAva2&backgroundColor=baffc9",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=WomanAva3&backgroundColor=ffd4b8",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=WomanAva4&backgroundColor=c8daff",
    // Boy
    "https://api.dicebear.com/7.x/avataaars/svg?seed=BoyAva1&backgroundColor=e0bbff",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=BoyAva2&backgroundColor=ffd8b8",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=BoyAva3&backgroundColor=fff4ba",
    // Girl
    "https://api.dicebear.com/7.x/avataaars/svg?seed=GirlAva1&backgroundColor=ffc8dd",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=GirlAva2&backgroundColor=b3e5fc",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=GirlAva3&backgroundColor=ffccb3",
    // Elder Man
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ElderManAva&backgroundColor=c8e6c9",
    // Elder Woman
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ElderWomanAva&backgroundColor=ffe0b2",
    // Extra variety
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ExtraAva1&backgroundColor=f0f4c3",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ExtraAva2&backgroundColor=d1c4e9",
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedAvatar(event.target.result);
        setShowProfileOptions(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = (e) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const handleFileUploadClick = (e) => {
    e.stopPropagation();
  };

  return (
    <div className="topbar">
      {/* Left: Greeting */}
      <div className="greeting">
        <h2>Hello, <span className="userName">{currentUser?.username || "Guest"}</span></h2>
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
            src={selectedAvatar}
            alt="Profile"
            className="profile-pic"
          />
          {/* Dropdown */}
          {showProfileOptions && (
            <div className="profile-dropdown" onClick={(e) => e.stopPropagation()}>
              {/* Upload from Gallery */}
              <div className="avatar-category upload-section">
                <button className="upload-btn" onClick={triggerFileInput}>
                  📁 Upload from Gallery
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  onClick={handleFileUploadClick}
                  style={{ display: "none" }}
                />
              </div>

              {/* Predefined Avatars */}
              <div className="avatar-category">
                <div className="avatar-list">
                  {avatars.map((avatar, index) => (
                    <img
                      key={`avatar-${index}`}
                      src={avatar}
                      alt={`Avatar ${index + 1}`}
                      className="avatar-option"
                      onClick={() => {
                        setSelectedAvatar(avatar);
                        setShowProfileOptions(false);
                      }}
                      title={`Avatar ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Topbar;
