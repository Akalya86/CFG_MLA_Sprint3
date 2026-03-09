import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from 'react-bootstrap';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';
// CRITICAL: Import the CSS file containing the shared card styles
import './trackExerciseNew.css'; // Adjust the path/filename if your shared CSS is elsewhere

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

// The component now accepts the onLogout prop
const Journal = ({ currentUser, onLogout }) => {
    const [startDate, setStartDate] = useState(moment().startOf('week').toDate());
    const [endDate, setEndDate] = useState(moment().endOf('week').toDate());
    const [exercises, setExercises] = useState([]);
    const navigate = useNavigate();

    // Define the tabs for navigation within the card
    const tabs = [
        { label: 'Track New Exercise', route: '/trackExercisenew' },
        { label: 'Statistics', route: '/statistics' },
        { label: 'Weekly Journal', route: '/journal' },
    ];

    const fetchExercises = async () => {
        try {
            // Extract username from currentUser object
            const username = currentUser?.username || currentUser?.id || currentUser;
            
            // Using the current date states to construct the API URL
            const url = `${ANALYTICS_BASE_URL}/stats/weekly/?user=${username}&start=${moment(startDate).format('YYYY-MM-DD')}&end=${moment(endDate).format('YYYY-MM-DD')}`;
            console.log('📓 Fetching journal data from:', url);
            
            const response = await axios.get(url);
            console.log('✅ Journal API Response:', response.data);
            
            if (response.data.stats && Array.isArray(response.data.stats)) {
                setExercises(response.data.stats);
            } else {
                console.error('Unexpected response structure:', response.data);
                setExercises([]);
            }
        } catch (error) {
            console.error('❌ Failed to fetch exercises:', error);
            if (error.response) {
                console.error('   Response status:', error.response.status);
                console.error('   Response data:', error.response.data);
            }
        }
    };

    useEffect(() => {
        fetchExercises();
    }, [currentUser, startDate, endDate]);

    const goToPreviousWeek = () => {
        setStartDate(moment(startDate).subtract(1, 'weeks').startOf('week').toDate());
        setEndDate(moment(endDate).subtract(1, 'weeks').endOf('week').toDate());
    };

    const goToNextWeek = () => {
        // Prevent navigating past the current week
        if (moment(startDate).isSame(moment().startOf('week'), 'week')) return; 

        setStartDate(moment(startDate).add(1, 'weeks').startOf('week').toDate());
        setEndDate(moment(endDate).add(1, 'weeks').endOf('week').toDate());
    };
    
    // Check if the current view is the current week to disable 'Next' button
    const isCurrentWeek = moment(startDate).isSame(moment().startOf('week'), 'week');


    // Format the date range for display (e.g., "Nov 03 – Nov 09, 2025")
    const dateRangeDisplay = `${moment(startDate).format('MMM DD')} – ${moment(endDate).format('MMM DD, YYYY')}`;


    return (
        // 1. New Dark Page and Card Structure
        <div className="track-exercise-page dark-bg">
            <div className="tracking-card-main">
                
                {/* 2. Tabs for navigation */}
                <div className="card-tabs">
                    {tabs.map((tab) => (
                        <div 
                            key={tab.route}
                            // Highlight the active tab (Weekly Journal)
                            className={`card-tab ${tab.route === '/journal' ? 'active-tab' : ''}`}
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
                    {/* Use the new title style */}
                    <h2 className="card-title">Weekly Exercise Journal</h2>
                    
                    <div className="journal-content-wrapper" style={{textAlign: 'center', padding: '20px'}}>
                    
                        {/* ------------------------------------- */}
                        {/* UPDATED DATE NAVIGATION STRUCTURE     */}
                        {/* ------------------------------------- */}
                        <div className="date-navigation-wrapper" style={{maxWidth: '400px', margin: '0 auto 30px'}}>
                            
                            {/* 1. Date Display (Top) */}
                            <div style={{color: '#fff', fontSize: '1.2em', fontWeight: 'bold', marginBottom: '15px', textAlign: 'center'}}>
                                {dateRangeDisplay}
                            </div>

                            {/* 2. Buttons (Bottom) */}
                            <div style={{display: 'flex', justifyContent: 'space-between'}}>
                                
                                {/* Previous Button */}
                                <Button 
                                    className="button-small save-btn-blue" 
                                    onClick={goToPreviousWeek} 
                                    style={{ padding: '8px 15px', fontSize: '0.9em', width: '45%' }}
                                >
                                    &larr; Previous
                                </Button>

                                {/* Next Button */}
                                <Button 
                                    className={`button-small save-btn-blue ${isCurrentWeek ? 'disabled' : ''}`} 
                                    onClick={goToNextWeek}
                                    style={{ padding: '8px 15px', fontSize: '0.9em', width: '45%' }}
                                    disabled={isCurrentWeek} // Disable if viewing the current week
                                >
                                    Next &rarr;
                                </Button>
                            </div>
                        </div>
                        {/* ------------------------------------- */}
                        
                        
                        {/* Exercise List */}
                        <ul style={{listStyle: 'none', padding: 0, color: '#fff', maxWidth: '400px', margin: '0 auto'}}>
                            {exercises && exercises.length > 0 ? (
                                exercises.map((exercise, index) => (
                                    <li 
                                        key={index} 
                                        className="exercise-journal-data"
                                        style={{ 
                                            textAlign: 'left', 
                                            padding: '10px', 
                                            borderBottom: '1px solid #444' 
                                        }}
                                    >
                                        <strong style={{color: '#4DB5F4'}}>{exercise.exerciseType}</strong> - {exercise.totalDuration} minutes
                                    </li>
                                ))
                            ) : (
                                <li style={{paddingTop: '20px'}}>No exercises found for this period.</li>
                            )}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Journal;