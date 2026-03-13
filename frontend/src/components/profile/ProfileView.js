import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ProfileView.css";
import { getAuthBaseUrl } from "../../services/authBaseUrl";

const AUTH_BASE_URL = getAuthBaseUrl();

export default function ProfileView({ currentUser }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser?.id) {
      axios
        .get(`${AUTH_BASE_URL}/api/profile/${currentUser.id}`, { withCredentials: true })
        .then((res) => setUser(res.data))
        .catch((err) => console.error("Error fetching profile:", err));
    }
  }, [currentUser]);

  if (!user) return <div className="loading">Loading profile...</div>;

  const profile = user.profile || {};

  return (
    <div className="profile-view">
      <h2 className="profile-title">👤 Profile Details</h2>

      <div className="profile-card-container">
        {/* Account Info */}
        <div className="profile-card">
          <h3>Account Info</h3>
          <div className="field"><span className="label">👤 Username:</span><span className="value">{user.username || "—"}</span></div>
          <div className="field"><span className="label">📧 Email:</span><span className="value">{user.email || "—"}</span></div>
          <div className="field"><span className="label">👑 Title:</span><span className="value">{user.title || "—"}</span></div>
          <div className="field"><span className="label">📝 First Name:</span><span className="value">{user.firstname || "—"}</span></div>
          <div className="field"><span className="label">📝 Last Name:</span><span className="value">{user.lastname || "—"}</span></div>
          <div className="field"><span className="label"> ⚧ Gender:</span><span className="value">{user.gender || "—"}</span></div>
        </div>


        {/* Health & Preferences */}
        <div className="profile-card">
          <h3>Health & Preferences</h3>
          <div className="field"><span className="label">🎂 Age:</span><span className="value">{profile.age ?? "—"}</span></div>
          <div className="field">
            <span className="label">📏 Height:</span>
            <span className="value">
              {profile.height ? `${profile.height} cm` : "—"}
            </span>
          </div>
          <div className="field">
            <span className="label">⚖️ Weight:</span>
            <span className="value">
              {profile.weight ? `${profile.weight} kg` : "—"}
            </span>
          </div>

          {/* ✅ BMI directly from backend */}
          <div className="field">
            <span className="label">📊 BMI:</span>
            <span className="value">
              {profile.bmi ? `${profile.bmi} (${profile.bmiCategory})` : "—"}
            </span>
          </div>

          <div className="field">
            <span className="label">🎯 Fitness Goal:</span>
            <span className="value">{profile.fitnessGoal || "—"}</span>
          </div>
          <div className="field">
            <span className="label">🔥 Activity Level:</span>
            <span className="value">{profile.activityLevel || "—"}</span>
          </div>
          <div className="field">
            <span className="label">🥗 Diet Preference:</span>
            <span className="value">{profile.dietPreference || "—"}</span>
          </div>
          <div className="field">
            <span className="label">💪 Preferred Workout:</span>
            <span className="value">{profile.preferredWorkout || "—"}</span>
          </div>
          <div className="field">
            <span className="label">⏰ Preferred Time:</span>
            <span className="value">{profile.preferredTime || "—"}</span>
          </div>
          <div className="field">
            <span className="label">💧 Daily Water Intake:</span>
            <span className="value">
              {profile.dailyWaterIntake ? `${profile.dailyWaterIntake} L` : "—"}
            </span>
          </div>
          <div className="field">
            <span className="label">💤 Sleep Hours:</span>
            <span className="value">{profile.sleepHours ?? "—"}</span>
          </div>
          <div className="field">
            <span className="label">🚬 Smoker:</span>
            <span className="value">
              {profile.smoker === true ? "Yes" : profile.smoker === false ? "No" : "—"}
            </span>
          </div>
          <div className="field">
            <span className="label">🍷 Alcohol Consumer:</span>
            <span className="value">
              {profile.alcoholConsumer === true ? "Yes" : profile.alcoholConsumer === false ? "No" : "—"}
            </span>
          </div>
          <div className="field">
            <span className="label">⌚ Wearable Device:</span>
            <span className="value">{profile.wearableDevice || "—"}</span>
          </div>
        </div>
      </div>

      <button
        className="edit-btn"
        onClick={() => navigate("/dashboard/profile/edit")}
      >
        ✏️ Edit Your Profile
      </button>
    </div>
  );
}