import React, { useEffect, useState } from "react";
import Cards from "./Cards";
import Charts from "./Charts";
import "./Dashboard.css";

export default function Dashboard({ currentUser }) {
  const [profile, setProfile] = useState(null);

  // ✅ BMI calculation directly inside component
  const calculateBMI = (height, weight) => {
    if (!height || !weight) return "--";
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    return bmi.toFixed(1);
  };

  const getBMICategory = (bmi) => {
    if (bmi === "--") return "--";
    const value = parseFloat(bmi);
    if (value < 18.5) return "Underweight";
    if (value < 25) return "Normal";
    if (value < 30) return "Overweight";
    return "Obese";
  };

  useEffect(() => {
    if (!currentUser?.id) return;
    fetch(`http://localhost:8080/api/profile/${currentUser.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch profile");
        return res.json();
      })
      .then((data) => setProfile(data.profile))
      .catch((err) => console.error(err));
  }, [currentUser]);

  return (
    <>
      <div className="cards-container">
        <Cards title="Calories Burned" value="-- kcal" />
        <Cards title="Steps Taken" value="-- steps" />

        {/* ✅ BMI Card */}
        <Cards
          title="BMI"
          value={`${calculateBMI(profile?.height, profile?.weight)} (${getBMICategory(calculateBMI(profile?.height, profile?.weight))})`}
        />

        <Cards title="Other Info" value="--" />
      </div>
      <Charts />
    </>
  );
}