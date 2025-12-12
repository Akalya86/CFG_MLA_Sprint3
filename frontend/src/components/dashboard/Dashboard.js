import React from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Cards from "./Cards";
import Charts from "./Charts";
import "./Dashboard.css";

export default function Dashboard({ currentUser }) {
  return (
    <div className="dashboard">
      <Sidebar />
      <div className="dashboard-content">
        <Topbar currentUser={currentUser} />
        <div className="cards-container">
          <Cards title="Calories Burned" value="-- kcal" />
          <Cards title="Steps Taken" value="-- steps" />
          <Cards title="BMI" value="--" />
          <Cards title="Other Info" value="--" />
        </div>
        <Charts />
      </div>
    </div>
  );
}
