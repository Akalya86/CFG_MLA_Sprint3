import React, { useState, useRef, useEffect } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import "./Topbar.css";

const DEFAULT_AVATAR =
  "https://via.placeholder.com/150?text=User";

const Topbar = ({ currentUser, onLogout }) => {
  // Load avatar from localStorage on first render
  const [selectedAvatar, setSelectedAvatar] = useState(() => {
    return localStorage.getItem("userAvatar") || DEFAULT_AVATAR;
  });

  const [showProfileOptions, setShowProfileOptions] = useState(false);

  const profileRef = useRef(null);
  const fileInputRef = useRef(null);

  const avatars = [
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ManAva1&backgroundColor=ffb3ba",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ManAva2&backgroundColor=bae1ff",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=WomanAva1&backgroundColor=ffffba",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=WomanAva2&backgroundColor=baffc9",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=BoyAva1&backgroundColor=e0bbff",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=GirlAva1&backgroundColor=ffc8dd",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ExtraAva1&backgroundColor=f0f4c3",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=ExtraAva2&backgroundColor=d1c4e9"
  ];

  // Persist avatar whenever it changes
  useEffect(() => {
    if (selectedAvatar) {
      localStorage.setItem("userAvatar", selectedAvatar);
    }
  }, [selectedAvatar]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedAvatar(event.target.result);
      setShowProfileOptions(false);
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = (e) => {
    e.preventDefault();
    e.stopPropagation();
    fileInputRef.current.click();
  };

  const handleLogout = () => {
    // Optional: clear avatar on logout
    // localStorage.removeItem("userAvatar");
    onLogout();
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfileOptions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="topbar">
      <div className="greeting">
        <h2>
          Hello,{" "}
          <span className="userName">
            {currentUser?.username || "Guest"}
          </span>
        </h2>
      </div>

      <div className="topbar-right">
        <button className="icon-btn">
          <BellIcon className="icon" />
        </button>

        {/* Logout */}
        <div className="logout-option" onClick={handleLogout}>
          Logout
        </div>

        {/* Avatar */}
        <div
          className={`profile-pic-container ${
            showProfileOptions ? "active" : ""
          }`}
          onClick={() => setShowProfileOptions(!showProfileOptions)}
          ref={profileRef}
        >
          <img
            src={selectedAvatar}
            alt="Profile"
            className="profile-pic"
          />

          {showProfileOptions && (
            <div
              className="profile-dropdown"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="avatar-select-label">
                Select Profile Pic
              </div>

              {/* Upload from gallery */}
              <div className="upload-section">
                <button
                  className="upload-btn"
                  onMouseDown={triggerFileInput}
                >
                  📁 Upload from Gallery
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  style={{ display: "none" }}
                />
              </div>

              {/* Avatar presets */}
              <div className="avatar-list">
                {avatars.map((avatar, index) => (
                  <img
                    key={index}
                    src={avatar}
                    alt={`Avatar ${index}`}
                    className={`avatar-option ${
                      selectedAvatar === avatar
                        ? "selected-avatar"
                        : ""
                    }`}
                    onClick={() => {
                      setSelectedAvatar(avatar);
                      setShowProfileOptions(false);
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Topbar;