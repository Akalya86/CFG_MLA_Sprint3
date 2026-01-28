import React, { useState, useRef, useEffect } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import "./Topbar.css";

/* ✅ Clean default avatar */
const DEFAULT_AVATAR = "https://via.placeholder.com/150?text=User";

const Topbar = ({ currentUser, onLogout }) => {
  const username = currentUser?.username || "guest";
  const STORAGE_KEY = `userAvatar_${username}`;

  const [showProfileOptions, setShowProfileOptions] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(DEFAULT_AVATAR);

  const profileRef = useRef(null);
  const fileInputRef = useRef(null);

  /* 🔁 OLD AVATAR SET (unchanged) */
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

  /* 🧠 Load avatar on login */
  useEffect(() => {
    const savedAvatar = localStorage.getItem(STORAGE_KEY);
    setSelectedAvatar(savedAvatar || DEFAULT_AVATAR);
  }, [STORAGE_KEY]);

  /* 💾 Save avatar when changed */
  useEffect(() => {
    if (selectedAvatar) {
      localStorage.setItem(STORAGE_KEY, selectedAvatar);
    }
  }, [selectedAvatar, STORAGE_KEY]);

  /* ❌ Close dropdown on outside click */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* 📁 Upload from gallery */
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedAvatar(reader.result);
      setShowProfileOptions(false);
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = (e) => {
    e.stopPropagation();
    fileInputRef.current.click();
  };

  return (
    <div className="topbar">
      <div className="greeting">
        <h2>
          Hello, <span className="userName">{username}</span>
        </h2>
      </div>

      <div className="topbar-right">
        <button className="icon-btn">
          <BellIcon className="icon" />
        </button>

        <div className="logout-option" onClick={onLogout}>
          Logout
        </div>

        {/* 👤 PROFILE */}
        <div
          className="profile-pic-container"
          ref={profileRef}
          onClick={() => setShowProfileOptions((prev) => !prev)}
        >
          <img
            src={selectedAvatar}
            alt="Profile"
            className="profile-pic"
            onError={(e) => (e.currentTarget.src = DEFAULT_AVATAR)}
          />

          {showProfileOptions && (
            <div
              className="profile-dropdown"
              onClick={(e) => e.stopPropagation()} // 🔑 important
            >
              <div className="avatar-select-label">
                Select Profile Pic
              </div>

              <div className="upload-section">
                <button className="upload-btn" onClick={triggerFileInput}>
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

              <div className="avatar-list">
                {avatars.map((avatar, index) => (
                  <img
                    key={index}
                    src={avatar}
                    alt={`Avatar ${index}`}
                    className={`avatar-option ${
                      selectedAvatar === avatar ? "selected-avatar" : ""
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