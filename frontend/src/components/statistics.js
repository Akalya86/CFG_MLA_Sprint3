
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // Import useNavigate for the tabs
// CRITICAL: Import the CSS file containing the .card-tabs, .tracking-card-main, etc. styles
import './trackExerciseNew.css'; // Adjust the path/filename if needed

// The component now accepts the onLogout prop
const Statistics = ({ currentUser, onLogout }) => { 
    const [data, setData] = useState([]);
    const navigate = useNavigate();

    // Define the tabs for navigation within the card
    const tabs = [
        { label: 'Track New Exercise', route: '/trackExercisenew' },
        { label: 'Statistics', route: '/statistics' },
        { label: 'Weekly Journal', route: '/journal' },
    ];

    useEffect(() => {
        const url = `http://localhost:5050/stats/${currentUser}`;

        axios.get(url)
            .then(response => {
                setData(response.data.stats);
            })
            .catch(error => {
                console.error('There was an error fetching the data!', error);
            });
    }, [currentUser]);

    const currentUserData = data.find(item => item.username === currentUser);

    return (
        // 1. New Dark Page and Card Structure
        <div className="track-exercise-page dark-bg">
            <div className="tracking-card-main">
                
                {/* 2. Tabs for navigation */}
                <div className="card-tabs">
                    {tabs.map((tab) => (
                        <div 
                            key={tab.route}
                            // Highlight the active tab (Statistics)
                            className={`card-tab ${tab.route === '/statistics' ? 'active-tab' : ''}`}
                            onClick={() => navigate(tab.route)}
                        >
                            {tab.label}
                        </div>
                    ))}
                    {/* Logout Tab */}
                    <div className="card-tab logout-tab" onClick={onLogout}>
                        Logout
                    </div>
                </div>

                {/* 3. Main Content Area */}
                <div className="card-content">
                    {/* New Card Title Style */}
                    <h2 className="card-title">Your Fitness Statistics</h2> 
                    
                    {/* Existing statistics content is wrapped and styled for dark background */}
                    <div className="stats-data-wrapper" style={{textAlign: 'center'}}> 
                        <h4 style={{ color: '#ccc', marginBottom: '20px' }}>
                            Well done, {currentUser}! This is your overall effort:
                        </h4>
                        
                        {currentUserData ? (
                            currentUserData.exercises.map((item, index) => (
                                // Styled for visibility and alignment in the dark card
                                <div key={index} className="exercise-data" style={{ 
                                    color: '#fff', 
                                    textAlign: 'left', 
                                    padding: '10px 0', 
                                    borderBottom: '1px solid #444',
                                    maxWidth: '400px', // Restrict width for centering
                                    margin: '0 auto' // Center the data blocks
                                }}>
                                    <div>
                                        <strong style={{ color: '#4DB5F4' }}>{item.exerciseType}</strong>
                                    </div>
                                    <div>Total Duration: {item.totalDuration} min</div>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: '#ccc' }}>No data available</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Statistics;
