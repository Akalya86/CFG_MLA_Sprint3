import React, { useEffect, useState } from "react";
import axios from "axios";
import moment from "moment";
import Charts from "./Charts";
import Statistics from "../statistics";
import "./Dashboard.css";
import GPSRoutes from "./GPSRoutes";
import { getAuthBaseUrl } from "../../services/authBaseUrl";

const AUTH_BASE_URL = getAuthBaseUrl();

export default function Dashboard({ currentUser }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [stats, setStats] = useState([]);

  // Fetch user profile
  useEffect(() => {
    if (!currentUser?.id) return;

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

  // Fetch weekly stats
  useEffect(() => {
    const username = currentUser?.username || currentUser?.id || currentUser;
    if (!username) return;

    const start = moment().startOf("week").format("YYYY-MM-DD");
    const end = moment().endOf("week").format("YYYY-MM-DD");
    const url = `http://localhost:5050/stats/weekly/?user=${username}&start=${start}&end=${end}`;

    axios
      .get(url)
      .then((resp) => {
        if (Array.isArray(resp.data.stats)) {
          setStats(resp.data.stats);
        }
      })
      .catch((err) => {
        console.error("Dashboard stats fetch error:", err);
      });
  }, [currentUser]);

  if (!user) {
    return <div className="loading">{error || "Loading dashboard..."}</div>;
  }

  const profile = user.profile || {};

  return (
    <>
      {/* GPS Routes / BMI Section */}
      <div className="dashboard-section">
        <GPSRoutes bmi={profile.bmi} bmiCategory={profile.bmiCategory} />
      </div>

      {/* Charts and Stats Section */}
      <div className="dashboard-section section-row">
        <div className="dashboard-widget">
          <Charts />
        </div>
        <div className="dashboard-widget">
          <Statistics currentUser={currentUser} />
        </div>
      </div>
    </>
  );
}