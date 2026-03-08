import React, { useEffect, useState } from "react";
import axios from "axios";   // ✅ use axios like ProfileView
import Charts from "./Charts";
import "./Dashboard.css";
import GPSRoutes from "./GPSRoutes";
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
          setUser(res.data); // full User object
        } else {
          setUser({ profile: res.data }); // wrap Profile-only response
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
      <>
        {/* GPS Routes Section - Week-based aggregation with BMI */}
      
          <GPSRoutes
            bmi={profile.bmi}
            bmiCategory={profile.bmiCategory}
          />
      

  
      <Charts />
    </>
  );
}