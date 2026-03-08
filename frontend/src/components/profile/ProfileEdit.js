import React, { useState, useEffect } from "react";
import axios from "axios";
import InlineField from "./InlineField";
import "./ProfileEdit.css";
import { useNavigate } from "react-router-dom";
import { getAuthBaseUrl } from "../../services/authBaseUrl";

const AUTH_BASE_URL = getAuthBaseUrl();

export default function ProfileEdit({ currentUser }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({});
  const [success, setSuccess] = useState({});
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser?.id) {
      axios
        .get(`${AUTH_BASE_URL}/api/profile/${currentUser.id}`, { withCredentials: true })
        .then((res) => {
          setUser(res.data);
          setProfile(res.data.profile || {});
        })
        .catch((err) => console.error("Error fetching profile:", err));
    }
  }, [currentUser]);

  const validateProfile = () => {
    let newErrors = {};

    if (!profile.age || profile.age < 0 || profile.age > 120) {
      newErrors.age = "Age must be between 0 and 120.";
    }
    if (!profile.height || profile.height < 50 || profile.height > 250) {
      newErrors.height = "Height must be between 50cm and 250cm.";
    }
    if (!profile.weight || profile.weight < 20 || profile.weight > 300) {
      newErrors.weight = "Weight must be between 20kg and 300kg.";
    }
    if (profile.sleepHours && (profile.sleepHours < 0 || profile.sleepHours > 24)) {
      newErrors.sleepHours = "Sleep hours must be between 0 and 24.";
    }

    return newErrors;
  };

  const handleSave = () => {
    const validationErrors = validateProfile();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      alert("Please fix validation errors before saving.");
      return;
    }

    axios
      .put(`${AUTH_BASE_URL}/api/profile/${currentUser.id}`, profile, { withCredentials: true })
      .then(() => {
        let newSuccess = {};
        Object.keys(profile).forEach((key) => (newSuccess[key] = "✓ Saved"));
        setSuccess(newSuccess);
        setErrors({});
        alert("Profile updated successfully!");
        navigate("/dashboard/profile/view");
      })
      .catch((err) => console.error("Error updating profile:", err));
  };

  if (!user) return <div className="loading">Loading profile...</div>;

  return (
    <div className="profile-edit">
      <h2 className="profile-title">✏️ Edit Your Profile</h2>

      <div className="profile-card-container">
        {/* Account Info (read-only) */}
        <div className="profile-card">
          <h3>Account Info</h3>
          <InlineField label="👑 Title" value={user.title} readOnly />
          <InlineField label="📝 First Name" value={user.firstname} readOnly />
          <InlineField label="📝 Last Name" value={user.lastname} readOnly />
          <InlineField label="⚧ Gender" value={user.gender} readOnly />
          <InlineField label="👤 Username" value={user.username} readOnly />
          <InlineField label="📧 Email" value={user.email} readOnly />
        </div>

        {/* Health & Preferences (editable) */}
        <div className="profile-card">
          <h3>Health & Preferences</h3>
          <InlineField label="🎂 Age" type="number" value={profile.age}
            onChange={(e) => setProfile((p) => ({ ...p, age: e.target.value }))}
            success={success.age} error={errors.age} />
          <InlineField label="📏 Height (cm)" type="number" value={profile.height}
            onChange={(e) => setProfile((p) => ({ ...p, height: e.target.value }))}
            success={success.height} error={errors.height} />
          <InlineField label="⚖️ Weight (kg)" type="number" value={profile.weight}
            onChange={(e) => setProfile((p) => ({ ...p, weight: e.target.value }))}
            success={success.weight} error={errors.weight} />
          <InlineField label="🏆 Fitness Goal" value={profile.fitnessGoal}
            onChange={(e) => setProfile((p) => ({ ...p, fitnessGoal: e.target.value }))}
            options={["Weight Loss","Muscle Gain","Endurance","General Fitness"]}
            success={success.fitnessGoal} error={errors.fitnessGoal} />
          <InlineField label="🔥 Activity Level" value={profile.activityLevel}
            onChange={(e) => setProfile((p) => ({ ...p, activityLevel: e.target.value }))}
            options={["Sedentary","Lightly Active","Moderately Active","Very Active","Athlete"]}
            success={success.activityLevel} error={errors.activityLevel} />
          <InlineField label="⌚ Wearable Device" value={profile.wearableDevice}
            onChange={(e) => setProfile((p) => ({ ...p, wearableDevice: e.target.value }))}
            options={["None","Apple Watch","Fitbit","Garmin","Samsung Galaxy Watch"]}
            success={success.wearableDevice} error={errors.wearableDevice} />
          <InlineField label="🥗 Diet Preference" value={profile.dietPreference}
            onChange={(e) => setProfile((p) => ({ ...p, dietPreference: e.target.value }))}
            options={["Vegetarian","Vegan","Keto","Paleo","Balanced"]}
            success={success.dietPreference} error={errors.dietPreference} />
          <InlineField label="🏥 Medical Conditions" type="text" value={profile.medicalConditions}
            onChange={(e) => setProfile((p) => ({ ...p, medicalConditions: e.target.value }))}
            success={success.medicalConditions} error={errors.medicalConditions} />
          <InlineField label="💤 Sleep Hours" type="number" value={profile.sleepHours}
            onChange={(e) => setProfile((p) => ({ ...p, sleepHours: e.target.value }))}
            success={success.sleepHours} error={errors.sleepHours} />
          <InlineField label="⏰ Workout Time" value={profile.workoutTime}
            onChange={(e) => setProfile((p) => ({ ...p, workoutTime: e.target.value }))}
            options={["Morning","Afternoon","Evening"]}
            success={success.workoutTime} error={errors.workoutTime} />
          <InlineField label="📈 Experience Level" value={profile.experienceLevel}
            onChange={(e) => setProfile((p) => ({ ...p, experienceLevel: e.target.value }))}
            options={["Beginner","Intermediate","Advanced"]}
            success={success.experienceLevel} error={errors.experienceLevel} />
        </div>
      </div>

      <button className="edit-btn" onClick={handleSave}>
        💾 Save Changes
      </button>
    </div>
  );
}
