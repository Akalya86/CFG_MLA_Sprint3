import React from "react";
import Cards from "./Cards";
import Charts from "./Charts";
import "./Dashboard.css";

export default function Dashboard() {
  return (
    <>
      <div className="cards-container">
        <Cards title="Calories Burned" value="-- kcal" />
        <Cards title="Steps Taken" value="-- steps" />
        <Cards title="BMI" value="--" />
        <Cards title="Other Info" value="--" />
      </div>
      <Charts />
    </>
  );
}