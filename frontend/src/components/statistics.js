// Statistics.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import { Pie } from 'react-chartjs-2';
import 'react-datepicker/dist/react-datepicker.css';
import './statistics.css';

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(ArcElement, Tooltip, Legend);

const getAnalyticsBaseUrl = () => {
  if (process.env.REACT_APP_ANALYTICS_BASE_URL) {
    return process.env.REACT_APP_ANALYTICS_BASE_URL;
  }

  if (typeof window !== 'undefined' && window.location.port === '3000') {
    return `${window.location.protocol}//${window.location.hostname}:5050`;
  }

  return '';
};

const ANALYTICS_BASE_URL = getAnalyticsBaseUrl();

const Statistics = ({ currentUser }) => {
  const [data, setData] = useState([]);
  const [startDate, setStartDate] = useState(moment().startOf('week').toDate());
  const [endDate, setEndDate] = useState(moment().endOf('week').toDate());

  const fetchData = async () => {
    try {
      const username = currentUser?.username || currentUser?.id || currentUser;
      
      const url = `${ANALYTICS_BASE_URL}/stats/weekly/?user=${username}&start=${moment(
        startDate
      ).format('YYYY-MM-DD')}&end=${moment(endDate).format('YYYY-MM-DD')}`;
      
      const resp = await axios.get(url);
      if (Array.isArray(resp.data.stats)) {
        setData(resp.data.stats);
      } else {
        setData([]);
      }
    } catch (err) {
      console.error("Failed to fetch stats:", err);
      setData([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser, startDate, endDate]);

  const weightKg = currentUser?.weight || 70; // default 70 kg if missing
  const heightM = currentUser?.height ? currentUser.height / 100 : null;
  const bmi = heightM && weightKg ? (weightKg / (heightM * heightM)).toFixed(1) : '--';

  // --- Totals ---
  let totalDuration = 0;
  let totalCalories = 0;

  const activityMap = {};
  data.forEach(item => {
    const type = item.exerciseType || "Unknown";
    const durationMin = item.totalDuration || 0;
    const durationHours = durationMin / 60;
    const met = MET_VALUES[type] || MET_VALUES.Unknown;
    const caloriesBurned = met * weightKg * durationHours;

    if (!activityMap[type]) activityMap[type] = { duration: 0, calories: 0 };
    activityMap[type].duration += durationMin;
    activityMap[type].calories += caloriesBurned;

    totalDuration += durationMin;
    totalCalories += caloriesBurned;
  });

  const activityLabels = Object.keys(activityMap);
  const durationValues = activityLabels.map(a => activityMap[a].duration);

  const pieData = {
    labels: activityLabels,
    datasets: [
      {
        data: durationValues,
        backgroundColor: ['#4DB5F4', '#FF7F50', '#FFD700', '#FF69B4', '#32CD32', '#8A2BE2'],
      },
    ],
  };

  const goalMinutes = 150;
  const goalAchieved = totalDuration ? Math.min((totalDuration / goalMinutes) * 100, 100) : 0;

  return (
    <div className="stats-container-layout">

      {/* ===== TOP PANELS ===== */}
      <div className="top-panels">
        <div className="stat-panel panel-blue">
          <h4>Weight</h4>
          <p className="panel-value">{weightKg ? `${weightKg} kg` : '--'}</p>
        </div>
        <div className="stat-panel panel-yellow">
          <h4>Height</h4>
          <p className="panel-value">{heightM ? `${currentUser.height} cm` : '--'}</p>
        </div>
        <div className="stat-panel panel-green">
          <h4>BMI</h4>
          <p className="panel-value">{bmi}</p>
        </div>
        <div className="stat-panel panel-orange">
          <h4>Total Duration</h4>
          <p className="panel-value">{totalDuration} min</p>
        </div>
        <div className="stat-panel panel-red">
          <h4>Total Calories</h4>
          <p className="panel-value">{totalCalories.toFixed(1)} kcal</p>
        </div>
        <div className="stat-panel panel-purple">
          <h4>Goal Achieved</h4>
          <p className="panel-value">{goalAchieved.toFixed(1)}%</p>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="main-content">
        <div className="left-panel">
          <div className="stat-table-card">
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
                {activityLabels.map(act => (
                  <tr key={act}>
                    <td>{act}</td>
                    <td>{activityMap[act].duration}</td>
                    <td>{activityMap[act].calories.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="right-panel">
          <div className="date-picker-card">
            <h4>Select Date Range</h4>
            <div className="date-row">
              <DatePicker selected={startDate} onChange={setStartDate} dateFormat="yyyy-MM-dd"/>
              <DatePicker selected={endDate} onChange={setEndDate} dateFormat="yyyy-MM-dd"/>
              <button onClick={fetchData}>Apply</button>
            </div>
          </div>

          <div className="pie-chart-card">
            <h3>Activity Share</h3>
            <div className="small-pie">
              <Pie data={pieData} />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Statistics;