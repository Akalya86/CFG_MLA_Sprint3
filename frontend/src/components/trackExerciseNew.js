
import React, { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { trackExercise } from '../api';
import 'bootstrap/dist/css/bootstrap.min.css';
// Import only the necessary Material UI icons
import DirectionsRunIcon from '@material-ui/icons/DirectionsRun';
import BikeIcon from '@material-ui/icons/DirectionsBike';
import PoolIcon from '@material-ui/icons/Pool';
import FitnessCenterIcon from '@material-ui/icons/FitnessCenter';
import SpaIcon from '@material-ui/icons/Spa'; // Used for Yoga/Meditation
// Remove: import OtherIcon from '@material-ui/icons/HelpOutline'; 

import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './trackExerciseNew.css';
import { useNavigate } from 'react-router-dom';

// ⬅️ CRITICAL: Accept onLogout prop here, as the logout button is now inside this page
const TrackExerciseNew = ({ currentUser, onLogout }) => { 
    const [state, setState] = useState({
        // Renamed 'Gym' to 'Weights' and added 'Yoga' for the new icons
        exerciseType: 'Running', 
        description: '',
        duration: 0,
        date: new Date(),
    });
    const [message, setMessage] = useState('');

    const navigate = useNavigate(); // Initialize useNavigate for tab switching

    // Define the tabs for the navigation header inside the card
    const tabs = [
        { label: 'Track New Exercise', route: '/trackExercisenew' },
        { label: 'Statistics', route: '/statistics' },
        { label: 'Weekly Journal', route: '/journal' },
    ];

    // Define the icons, replacing 'Other' with 'Yoga'
    const icons = [
        { type: 'Running', label: 'Run', icon: DirectionsRunIcon },
        { type: 'Cycling', label: 'Cycle', icon: BikeIcon },
        { type: 'Swimming', label: 'Swim', icon: PoolIcon },
        { type: 'Weights', label: 'Weights', icon: FitnessCenterIcon },
        { type: 'Yoga', label: 'Yoga', icon: SpaIcon },
    ];

    const onSubmit = async (e) => {
        e.preventDefault();
        // ... (onSubmit logic remains the same) ...
        const dataToSubmit = {
            username: currentUser,
            ...state,
        };

        try {
            const response = await trackExercise(dataToSubmit);
            console.log(response.data);

            setState({
                exerciseType: '',
                description: '',
                duration: 0,
                date: new Date(),
            });

            setMessage('Activity logged successfully! Well done!');
            setTimeout(() => setMessage(''), 2000);

        } catch (error) {
            console.error('There was an error logging your activity!', error);
        }
    };

    return (
        // Changed className to dark-bg for the global page style
        <div className="track-exercise-page dark-bg"> 
            
            <div className="tracking-card-main"> 
                
                {/* 1. New Tab Navigation/Header */}
                <div className="card-tabs">
                    {tabs.map((tab) => (
                        <div 
                            key={tab.route}
                            // The current page is 'active-tab'
                            className={`card-tab ${tab.route === '/trackExercisenew' ? 'active-tab' : ''}`}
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

                {/* 2. Main Card Content */}
                <div className="card-content">
                    {/* Updated Title and applied new class */}
                    <h2 className="card-title">Track Your Activity</h2> 

                    <Form onSubmit={onSubmit} className="tracking-form"> 
                        
                        {/* Exercise Type Grid (Now rendered dynamically) */}
                        <div className="exercise-types-grid">
                            {icons.map((item) => {
                                const IconComponent = item.icon;
                                return (
                                    <div 
                                        key={item.type}
                                        // Changed 'selected' class to 'selected-icon' to avoid conflicts
                                        className={`exercise-option ${state.exerciseType === item.type ? 'selected-icon' : ''}`} 
                                        onClick={() => setState({ ...state, exerciseType: item.type })}
                                    >
                                        <IconComponent className="exercise-icon" />
                                        <p>{item.label}</p>
                                    </div>
                                );
                            })}
                        </div> 

                        {/* Date Picker Group - Now uses input-group class */}
                        <Form.Group controlId="formDate" className="input-group">
                            <Form.Label>Date:</Form.Label>
                            <DatePicker
                                selected={state.date}
                                onChange={(date) => setState({ ...state, date })}
                                dateFormat="yyyy/MM/dd"
                                className="form-control"
                            />
                        </Form.Group>

                        {/* Description - Now uses input-group class */}
                        <Form.Group controlId="description" className="input-group">
                            <Form.Label>Description:</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                required
                                value={state.description}
                                onChange={(e) => setState({ ...state, description: e.target.value })}
                                placeholder="Describe your activity (e.g., 30 minute jog, 45 mins weight training)."
                            />
                        </Form.Group>

                        {/* Duration - Now uses input-group class */}
                        <Form.Group controlId="duration" className="input-group">
                            <Form.Label>Duration (in minutes):</Form.Label>
                            <Form.Control
                                type="number"
                                required
                                value={state.duration}
                                onChange={(e) => setState({ ...state, duration: e.target.value })}
                                placeholder="0"
                            />
                        </Form.Group>

                        {/* Updated Button Class */}
                        <Button type="submit" className="save-btn-blue"> 
                            Save Activity
                        </Button>
                    </Form>
                    {message && <p className="success-message">{message}</p>}
                </div>
            </div>
        </div>
    );
};

export default TrackExerciseNew;
