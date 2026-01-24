import React, { useEffect, useState } from "react";
import axios from "axios";   // ✅ use axios like ProfileView
import Cards from "./Cards";
import Charts from "./Charts";
import "./Dashboard.css";

export default function Dashboard({ currentUser }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    console.log("Dashboard: currentUser prop is", currentUser);

    if (!currentUser?.id) {
      console.warn("Dashboard: currentUser.id is missing, skipping fetch");
      return;
    }

    const url = `http://localhost:8080/api/profile/${currentUser.id}`;
    console.log("Dashboard: fetching from URL:", url);

    axios
      .get(url)
      .then((res) => {
        console.log("Dashboard: fetch succeeded, raw response:", res);
        console.log("Dashboard API response (res.data):", res.data);

        // 🔎 Adjust depending on backend response shape
        if (res.data.profile) {
          console.log("Dashboard: detected full User object");
          setUser(res.data); // full User object
        } else {
          console.log("Dashboard: detected Profile-only response, wrapping");
          setUser({ profile: res.data }); // wrap Profile-only response
        }
      })
      .catch((err) => {
        console.error("Dashboard fetch error:", err);
      });
  }, [currentUser]);

  if (!user) {
    console.log("Dashboard: user state is null, showing loading...");
    return <div className="loading">Loading dashboard...</div>;
  }

  const profile = user.profile || {};
  console.log("Dashboard: extracted profile object:", profile);

  return (
    <>
      <div className="cards-container">
        <Cards title="Calories Burned" value="-- kcal" />
        <Cards title="Steps Taken" value="-- steps" />

        {/* ✅ BMI Card */}
        <Cards
          title="BMI"
          value={
            profile.bmi
              ? `${profile.bmi} (${profile.bmiCategory})`
              : "--"
          }
        />

        <Cards title="Other Info" value="--" />
      </div>

      <Charts />
    </>
  );
}