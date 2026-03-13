import React, { useEffect, useState } from "react";
import axios from "axios";
import GPSRoutes from "./GPSRoutes";
import Statistics from "../statistics";
import "./Dashboard.css";
import { getAuthBaseUrl } from "../../services/authBaseUrl";

const AUTH_BASE_URL = getAuthBaseUrl();

export default function Dashboard({ currentUser }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser?.id) {
      return;
    }

    const url = `${AUTH_BASE_URL}/api/profile/${currentUser.id}`;

    axios
      .get(url, { withCredentials: true })
      .then((res) => {
        if (res.data.profile) {
          setUser(res.data);
        } else {
          setUser({ profile: res.data });
        }
        setError("");
      })
      .catch((err) => {
        console.error("Dashboard fetch error:", err);
        setError("Unable to load dashboard profile data.");
      });
  }, [currentUser]);

  if (!user) {
    return <div className="loading">{error || "Loading dashboard..."}</div>;
  }

  const profile = user.profile || {};

  return (
    <div className="dashboard-wrapper">

      {/* TOP SECTION */}
      <div className="top-row">

        {/* PROFILE CARDS */}
        <div className="profile-stats">

          <div className="stat-card">
            <h3>Height</h3>
            <p>{profile.height || "--"} cm</p>
          </div>

          <div className="stat-card">
            <h3>Weight</h3>
            <p>{profile.weight || "--"} kg</p>
          </div>

          <div className="stat-card">
            <h3>BMI</h3>
            <p>{profile.bmi || "--"}</p>
            <span>{profile.bmiCategory || ""}</span>
          </div>

        </div>

        {/* GPS ROUTES */}
        <div className="map-section">
          <GPSRoutes
            bmi={profile.bmi}
            bmiCategory={profile.bmiCategory}
          />
        </div>

      </div>

      {/* ANALYTICS */}
      <Statistics currentUser={currentUser} />

    </div>
  );
}