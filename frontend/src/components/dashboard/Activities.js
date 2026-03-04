// Activities.js - Main component for displaying and managing user activities on the dashboard.
import React, { useState, useEffect } from "react";
import { getActivities } from "../../api";
import TrackExerciseNew from "../trackExerciseNew";
import "./Activities.css";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
// Icons
import DirectionsRunIcon from '@material-ui/icons/DirectionsRun';
import BikeIcon from '@material-ui/icons/DirectionsBike';
import PoolIcon from '@material-ui/icons/Pool';
import FitnessCenterIcon from '@material-ui/icons/FitnessCenter';
import SpaIcon from '@material-ui/icons/Spa';
import DirectionsWalkIcon from '@material-ui/icons/DirectionsWalk';
import FavoriteIcon from '@material-ui/icons/Favorite';
import TrendingUpIcon from '@material-ui/icons/TrendingUp';
import EmojiEventsIcon from '@material-ui/icons/EmojiEvents';
import FavoriteBorderIcon from '@material-ui/icons/FavoriteBorder';
import ThumbUpIcon from '@material-ui/icons/ThumbUp';

export default function Activities({ currentUser, onLogout }) {
  const [activities, setActivities] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const response = await getActivities();
      setActivities(response.data || []);
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  };

  const iconMap = {
    'Running': DirectionsRunIcon,
    'Cycling': BikeIcon,
    'Swimming': PoolIcon,
    'Gym': FitnessCenterIcon,
    'Yoga': SpaIcon,
    'Walking': DirectionsWalkIcon,
    'Cardio': FavoriteIcon,
    'Training': TrendingUpIcon,
    'Events': EmojiEventsIcon,
    'Wellness': FavoriteBorderIcon,
    'Performance': ThumbUpIcon,
  };

  const hashToColor = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360; // hue
    return `linear-gradient(135deg, hsl(${h} 70% 50% / 0.95), hsl(${(h+30)%360} 70% 45% / 0.95))`;
  };

  const handleActivityClick = (activity) => {
    setSelectedActivity(activity);
    setShowPanel(true);
  };

  const handleAddNew = () => {
    setSelectedActivity({ __addMode: true });
    setShowPanel(true);
  };

  const handleClose = () => {
    setShowPanel(false);
    setSelectedActivity(null);
  };

  return (
    <div className="activities-page-container">
      {/* Left side - Activities boxes */}
      <div className="activities-left">
        <div className="activities-section">
          <h2 className="section-title">My Activities</h2>
          
          <div className="activities-grid">
            {activities && activities.length > 0 ? (
              activities.map((activity, index) => (
                <div
                    key={index}
                    className="activity-box"
                    onClick={() => handleActivityClick(activity)}
                  >
                    <div className="activity-top">
                      <div className="activity-icon-circle" style={{background: hashToColor(activity.name || '')}}>
                        {(() => {
                          const iconVal = activity.icon || '';
                          if (iconVal && iconVal.startsWith('pre:')) {
                            const key = iconVal.replace('pre:', '');
                            const Comp = iconMap[key] || iconMap[activity.name] || DirectionsRunIcon;
                            return <Comp className="activity-icon-svg" />;
                          }
                          if (iconVal && !iconVal.startsWith('pre:')) {
                            return <img src={iconVal} alt={activity.name} className="activity-icon-img" />;
                          }
                          const Comp2 = iconMap[activity.name] || DirectionsRunIcon;
                          return <Comp2 className="activity-icon-svg" />;
                        })()}
                      </div>
                      <div className="activity-title">
                        <h3>{activity.name || activity}</h3>
                        <p className="activity-description">Click to edit</p>
                      </div>
                    </div>
                  </div>
              ))
            ) : (
              <div className="no-activities">
                <p>No activities yet. Add one to get started!</p>
              </div>
            )}
          </div>

          <button className="add-activity-btn" onClick={handleAddNew}>
            <PlusIcon className="icon" />
            Add New Activity
          </button>
        </div>
      </div>

      {/* Right side - TrackExerciseNew form */}
      {showPanel && (
        <div className="activities-right">
          <button className="close-panel-btn" onClick={handleClose}>
            <XMarkIcon className="icon" />
          </button>
          <div className="panel-content">
            {selectedActivity && selectedActivity.__addMode ? (
              <TrackExerciseNew currentUser={currentUser} onLogout={onLogout} mode="add" onActivityAdded={fetchActivities} />
            ) : (
              <TrackExerciseNew currentUser={currentUser} onLogout={onLogout} mode="activity" initialExerciseType={selectedActivity?.name || selectedActivity} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
