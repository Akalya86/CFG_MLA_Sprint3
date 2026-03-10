import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import moment from "moment";
import { Pie } from "react-chartjs-2";
import "react-datepicker/dist/react-datepicker.css";
import "./statistics.css";

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

const getAnalyticsBaseUrl = () => {
  if (process.env.REACT_APP_ANALYTICS_BASE_URL) {
    return process.env.REACT_APP_ANALYTICS_BASE_URL;
  }

  if (typeof window !== "undefined" && window.location.port === "3000") {
    return `${window.location.protocol}//${window.location.hostname}:5050`;
  }

  return "";
};

const ANALYTICS_BASE_URL = getAnalyticsBaseUrl();

const MET_VALUES = {
  Walking: 3.5,
  Running: 7.5,
  Cycling: 6,
  Swimming: 8,
  Yoga: 3,
  Gym: 5,
  Unknown: 3
};

const Statistics = ({ currentUser }) => {

  const [data, setData] = useState([]);

  const [startDate, setStartDate] = useState(
    moment().startOf("week").toDate()
  );

  const [endDate, setEndDate] = useState(
    moment().endOf("week").toDate()
  );

  const weight = currentUser?.profile?.weight || 70;

  const fetchData = async () => {

    try {

      const username =
        currentUser?.username ||
        currentUser?.id ||
        currentUser;

      const url =
        `${ANALYTICS_BASE_URL}/stats/weekly/?user=${username}` +
        `&start=${moment(startDate).format("YYYY-MM-DD")}` +
        `&end=${moment(endDate).format("YYYY-MM-DD")}`;

      const resp = await axios.get(url);

      if (Array.isArray(resp.data.stats)) {
        setData(resp.data.stats);
      } else {
        setData([]);
      }

    } catch (err) {

      console.error("Stats fetch error:", err);
      setData([]);

    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser, startDate, endDate]);

  const totalDuration = data.reduce(
    (sum, d) => sum + (d.totalDuration || 0),
    0
  );

  const activityMap = {};

  data.forEach((item) => {

    const type = item.exerciseType || "Unknown";
    const duration = item.totalDuration || 0;

    if (!activityMap[type]) {
      activityMap[type] = { duration: 0, calories: 0 };
    }

    activityMap[type].duration += duration;

    const met = MET_VALUES[type] || MET_VALUES["Unknown"];

    const calories =
      met *
      weight *
      (duration / 60);

    activityMap[type].calories += Math.round(calories);

  });

  const activityLabels = Object.keys(activityMap);

  const durationValues = activityLabels.map(
    (a) => activityMap[a].duration
  );

  const totalCalories =
    Object.values(activityMap)
      .reduce((sum, a) => sum + a.calories, 0);

  const goalMinutes = 150;

  const goalAchieved =
    totalDuration
      ? Math.min((totalDuration / goalMinutes) * 100, 100)
      : 0;

  const pieData = {
    labels: activityLabels,
    datasets: [
      {
        data: durationValues,
        backgroundColor: [
          "#4DB5F4",
          "#FF7F50",
          "#FFD700",
          "#32CD32",
          "#8A2BE2"
        ]
      }
    ]
  };

  return (

    <div className="stats-container">

      {/* STAT CARDS */}

      <div className="stats-cards">

        <div className="stat-box blue">
          <h3>Total Duration</h3>
          <p>{(totalDuration / 60).toFixed(2)} hr</p>
        </div>

        <div className="stat-box orange">
          <h3>Total Calories</h3>
          <p>{totalCalories} kcal</p>
        </div>

        <div className="stat-box green">
          <h3>Goal Achieved</h3>
          <p>{goalAchieved.toFixed(1)}%</p>
        </div>

      </div>


      {/* MAIN ANALYTICS LAYOUT */}

      <div className="analytics-layout">


        {/* LEFT SIDE — ACTIVITY TABLE */}

        <div className="activity-table">

          <h3>Activity Breakdown</h3>

          <table>

            <thead>
              <tr>
                <th>Activity</th>
                <th>Duration (min)</th>
                <th>Calories</th>
              </tr>
            </thead>

            <tbody>

              {activityLabels.map((act) => (
                <tr key={act}>
                  <td>{act}</td>
                  <td>{activityMap[act].duration}</td>
                  <td>{activityMap[act].calories}</td>
                </tr>
              ))}

            </tbody>

          </table>

        </div>


        {/* RIGHT SIDE */}

        <div className="right-analytics">


          {/* DATE PICKER */}

          <div className="date-picker">

            <h4>Date Range</h4>

            <div className="date-row">

              <DatePicker
                selected={startDate}
                onChange={setStartDate}
                dateFormat="yyyy-MM-dd"
              />

              <DatePicker
                selected={endDate}
                onChange={setEndDate}
                dateFormat="yyyy-MM-dd"
              />

              <button onClick={fetchData}>
                Apply
              </button>

            </div>

          </div>


          {/* PIE CHART */}

          <div className="pie-chart">

            <h3>Activity Share</h3>

            <div className="pie-wrapper">
              <Pie data={pieData} />
            </div>

          </div>

        </div>

      </div>

    </div>

  );
};

export default Statistics;