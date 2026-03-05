import React, { useEffect, useState } from "react";
import "./GPSRoutes.css";

export default function GPSRoutes({ bmi, bmiCategory }) {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(0); // 0 = current week
  const [weeks, setWeeks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showNoActivityModal, setShowNoActivityModal] = useState(false);
  const [stats, setStats] = useState({
    totalDistance: 0,
    totalCalories: 0,
    totalSteps: 0,
    totalTime: 0,
    routeCount: 0
  });

  useEffect(() => {
    fetchRoutes();
  }, []);

  useEffect(() => {
    updateStatsForWeek(selectedWeek);
  }, [routes, selectedWeek]);

  useEffect(() => {
    const weekRoutes = getRoutesForWeek(selectedWeek);
    setShowNoActivityModal(weekRoutes.length === 0 && !loading);
  }, [selectedWeek, loading]);

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5300/gps-routes');
      if (response.ok) {
        const data = await response.json();
        setRoutes(data);
        generateWeeks(data);
      }
    } catch (error) {
      console.error("Error fetching GPS routes:", error);
    } finally {
      setLoading(false);
    }
  };

  const getWeekStartDate = (weekOffset) => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysSinceMonday = (dayOfWeek + 6) % 7; // Mon=0 ... Sun=6
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - daysSinceMonday + (weekOffset * 7));
    startOfWeek.setHours(0, 0, 0, 0);
    return startOfWeek;
  };

  const getWeekEndDate = (weekOffset) => {
    const startDate = getWeekStartDate(weekOffset);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);
    return endDate;
  };

  const generateWeeks = (routesList) => {
    // Always generate weeks (even without routes) to allow past week selection
    const weeksArray = [];
    
    // Generate weeks for past 12 weeks
    for (let i = 0; i < 12; i++) {
      const offset = -i;
      const weekStart = getWeekStartDate(offset);
      const weekEnd = getWeekEndDate(offset);
      
      const label = offset === 0 
        ? 'This Week' 
        : `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      
      weeksArray.push({ label, offset });
    }

    setWeeks(weeksArray);
  };

  const getRoutesForWeek = (weekOffset) => {
    const weekStart = getWeekStartDate(weekOffset);
    const weekEnd = getWeekEndDate(weekOffset);

    return routes.filter(route => {
      const routeDate = new Date(route.createdAt);
      return routeDate >= weekStart && routeDate <= weekEnd;
    });
  };

  const updateStatsForWeek = (weekOffset) => {
    const weekRoutes = getRoutesForWeek(weekOffset);

    if (weekRoutes.length === 0) {
      setStats({
        totalDistance: 0,
        totalCalories: 0,
        totalSteps: 0,
        totalTime: 0,
        routeCount: 0
      });
      return;
    }

    const stats = weekRoutes.reduce((acc, route) => {
      return {
        totalDistance: acc.totalDistance + (Number(route.distance) || 0),
        totalCalories: acc.totalCalories + (Number(route.calories) || 0),
        totalSteps: acc.totalSteps + (Number(route.stepCount) || 0),
        totalTime: acc.totalTime + (Number(route.time) || 0),
        routeCount: acc.routeCount + 1
      };
    }, {
      totalDistance: 0,
      totalCalories: 0,
      totalSteps: 0,
      totalTime: 0,
      routeCount: 0
    });

    setStats(stats);
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m ${secs}s`;
  };

  const bmiValue = bmi ? `${bmi} (${bmiCategory || 'N/A'})` : '--';

  const handleDateChange = (e) => {
    const selected = new Date(e.target.value);
    // Find the week that contains this date and set selectedWeek
    const dayOfWeek = selected.getDay();
    const daysSinceMonday = (dayOfWeek + 6) % 7;
    const selectedWeekStart = new Date(selected);
    selectedWeekStart.setDate(selected.getDate() - daysSinceMonday);
    selectedWeekStart.setHours(0, 0, 0, 0);
    
    // Calculate offset from today's week
    const today = new Date();
    const todayDayOfWeek = today.getDay();
    const todayDaysSinceMonday = (todayDayOfWeek + 6) % 7;
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - todayDaysSinceMonday);
    thisWeekStart.setHours(0, 0, 0, 0);
    
    // Calculate number of weeks difference (negative = past, positive = future)
    const weeksDiff = Math.round((selectedWeekStart.getTime() - thisWeekStart.getTime()) / (7 * 24 * 60 * 60 * 1000));
    setSelectedWeek(weeksDiff);
    setSelectedDate(selected);
  };

  const getWeekRangeForDisplay = () => {
    const start = getWeekStartDate(selectedWeek);
    const end = getWeekEndDate(selectedWeek);
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  return (
    <>
      <div className="gps-routes-container">
        <h2 className="routes-title">📊 Weekly Cumulative Activity Stats</h2>

        {/* Week Selector with Calendar */}
        {!loading && weeks.length > 0 && (
          <div className="week-selector">
            <label className="week-label">Pick a Week:</label>
            <input 
              type="date" 
              value={selectedDate.toISOString().split('T')[0]}
              onChange={handleDateChange}
              className="week-calendar"
            />
            <span className="week-range">{getWeekRangeForDisplay()}</span>
          </div>
        )}

        {/* Stats Summary for Selected Week */}
        <div className="routes-stats-summary">
          <div className="stat-card">
            <h4>📏 Distance</h4>
            <p className="stat-value">{stats.totalDistance.toFixed(2)} km</p>
          </div>
          <div className="stat-card">
            <h4>🔥 Calories</h4>
            <p className="stat-value">{stats.totalCalories} kcal</p>
          </div>
          <div className="stat-card">
            <h4>👣 Steps</h4>
            <p className="stat-value">{stats.totalSteps.toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h4>⏱️ Time</h4>
            <p className="stat-value">{formatTime(stats.totalTime)}</p>
          </div>
          <div className="stat-card">
            <h4>🏃 Routes</h4>
            <p className="stat-value">{stats.routeCount}</p>
          </div>
        </div>

        {/* Modal for No Activity */}
        {showNoActivityModal && (
          <div className="modal-overlay" onClick={() => setShowNoActivityModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>No Activity This Week</h3>
                <button className="modal-close" onClick={() => setShowNoActivityModal(false)}>×</button>
              </div>
              <p className="modal-message">No activity found for this week. Go track one!</p>
              <button className="modal-button" onClick={() => setShowNoActivityModal(false)}>Got it</button>
            </div>
          </div>
        )}
      </div>

      {/* Separate BMI Section in Middle */}
      <div className="bmi-section-container">
        <h2 className="bmi-title">BMI Status</h2>
        <div className="bmi-card">
          <p className="bmi-label">Body Mass Index</p>
          <p className="bmi-value">{bmiValue}</p>
        </div>
      </div>
    </>
  );
}
