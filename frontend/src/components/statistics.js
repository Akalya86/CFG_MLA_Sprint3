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
      // Extract username from currentUser object
      const username = currentUser?.username || currentUser?.id || currentUser;
      
      const url = `${ANALYTICS_BASE_URL}/stats/weekly/?user=${username}&start=${moment(
        startDate
      ).format('YYYY-MM-DD')}&end=${moment(endDate).format('YYYY-MM-DD')}`;

      console.log('📊 Fetching stats from:', url);
      
      const resp = await axios.get(url);
      console.log('✅ Stats response:', resp.data);
      
      if (Array.isArray(resp.data.stats)) {
        setData(resp.data.stats);
      } else {
        setData([]);
      }
    } catch (err) {
      console.error("❌ Failed to fetch stats:", err);
      if (err.response) {
        console.error('   Response status:', err.response.status);
        console.error('   Response data:', err.response.data);
      }
      setData([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser, startDate, endDate]);

  // --- Totals ---
  const totalDuration = data.reduce((sum, d) => sum + (d.totalDuration || 0), 0);

  // --- Group by Activity ---
  const activityMap = {};
  data.forEach(item => {
    const type = item.exerciseType || "Unknown";
    if (!activityMap[type]) activityMap[type] = { duration: 0, calories: 0 };
    activityMap[type].duration += item.totalDuration || 0;
    activityMap[type].calories += item.calories || 0;
  });

  const activityLabels = Object.keys(activityMap);
  const durationValues = activityLabels.map(a => activityMap[a].duration);

  // --- Pie chart percentage ---
  const pieData = {
    labels: activityLabels,
    datasets: [
      {
        data: durationValues,
        backgroundColor: ['#4DB5F4', '#FF7F50', '#FFD700', '#FF69B4', '#32CD32', '#8A2BE2'],
      },
    ],
  };

  // --- Goal Achieved Calculation ---
  const goalMinutes = 150;
  const goalAchieved = totalDuration ? Math.min((totalDuration / goalMinutes) * 100, 100) : 0;

  return (
    <div className="stats-container-layout">
      
      {/* LEFT PANEL */}
      <div className="left-panel">

        <div className="stat-card">
          <h3>Total Duration</h3>
          <span className="big-value">{totalDuration} min</span>
        </div>

        <div className="stat-card">
          <h3>Goal Achieved</h3>
          <span className="big-value">{goalAchieved.toFixed(1)}%</span>
        </div>

        <div className="stat-table-card">
          <h3>Activity Breakdown</h3>
          <table>
            <thead>
              <tr>
                <th>Activity</th>
                <th>Duration (min)</th>
              </tr>
            </thead>
            <tbody>
              {activityLabels.map(act => (
                <tr key={act}>
                  <td>{act}</td>
                  <td>{activityMap[act].duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>


      {/* RIGHT PANEL */}
      <div className="right-panel">

        <div className="date-picker-card">
          <h4>Select Date Range</h4>
          <div className="date-row">
            <DatePicker selected={startDate} onChange={setStartDate} dateFormat="yyyy-MM-dd"/>
            <DatePicker selected={endDate} onChange={setEndDate} dateFormat="yyyy-MM-dd"/>
            <button onClick={fetchData}>Apply</button>
          </div>
        </div>

        {/* Calories Section */}
        <div className="calorie-cards">
          <h3>Calories Burned</h3>
          <div className="card-row">
            {activityLabels.map(act => (
              <div className="cal-card" key={act}>
                <span className="cal-title">{act}</span>
                <span className="cal-value">{activityMap[act].calories} kcal</span>
              </div>
            ))}
          </div>
        </div>

        {/* PIE CHART */}
        <div className="pie-chart-card">
          <h3>Activity Share</h3>
          <div className="small-pie">
            <Pie data={pieData} />
          </div>
        </div>

      </div>
      
    </div>
  );
};

export default Statistics;