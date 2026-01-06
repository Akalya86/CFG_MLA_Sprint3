
import React, { useState, useEffect } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { trackExercise, getActivities, addActivity, deleteActivity } from '../api';
import 'bootstrap/dist/css/bootstrap.min.css';
// Import only the necessary Material UI icons (v4.11.3 compatible - verified)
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
    const [activities, setActivities] = useState([]);
    const [activitiesFull, setActivitiesFull] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newActivityName, setNewActivityName] = useState('');
    const [newActivityIcon, setNewActivityIcon] = useState('');
    const [message, setMessage] = useState('');
    const [newActivityError, setNewActivityError] = useState('');
    const [suggestedActivities, setSuggestedActivities] = useState([]);
    const [showIconsPicker, setShowIconsPicker] = useState(false);
    const [iconsSearchQuery, setIconsSearchQuery] = useState('');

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
        { type: 'Gym', label: 'Gym', icon: FitnessCenterIcon },
        { type: 'Yoga', label: 'Yoga', icon: SpaIcon },
    ];

    // Map activity name -> icon component for known activities
    const iconMap = {
        'Running': DirectionsRunIcon,
        'Cycling': BikeIcon,
        'Swimming': PoolIcon,
        'Gym': FitnessCenterIcon,
        'Yoga': SpaIcon,
        'DirectionsRun': DirectionsRunIcon,
        'DirectionsBike': BikeIcon,
        'Pool': PoolIcon,
        'FitnessCenter': FitnessCenterIcon,
        'Spa': SpaIcon,
        'DirectionsWalk': DirectionsWalkIcon,
        'Favorite': FavoriteIcon,
        'TrendingUp': TrendingUpIcon,
        'EmojiEvents': EmojiEventsIcon,
        'FavoriteBorder': FavoriteBorderIcon,
        'ThumbUp': ThumbUpIcon,
    };

    // Comprehensive list of all Material-UI icons for the picker
    const allMaterialIcons = [
        { key: 'DirectionsRun', label: 'Running', comp: DirectionsRunIcon },
        { key: 'DirectionsBike', label: 'Cycling', comp: BikeIcon },
        { key: 'Pool', label: 'Swimming', comp: PoolIcon },
        { key: 'FitnessCenter', label: 'Gym/Weights', comp: FitnessCenterIcon },
        { key: 'Spa', label: 'Yoga', comp: SpaIcon },
        { key: 'DirectionsWalk', label: 'Walking', comp: DirectionsWalkIcon },
        { key: 'Favorite', label: 'Cardio/HIIT', comp: FavoriteIcon },
        { key: 'TrendingUp', label: 'Training', comp: TrendingUpIcon },
        { key: 'EmojiEvents', label: 'Sports Events', comp: EmojiEventsIcon },
        { key: 'FavoriteBorder', label: 'Wellness', comp: FavoriteBorderIcon },
        { key: 'ThumbUp', label: 'Performance', comp: ThumbUpIcon },
    ];

    useEffect(() => {
        fetchActivities();
    }, []);

    const fetchActivities = async () => {
        try {
            const res = await getActivities();
            const fullList = res.data; // Keep full objects {name, icon}
            const list = fullList.map(a => a.name);
            setActivities(list); // Store names for dropdown
            setActivitiesFull(fullList); // store full objects for icon lookup
            // If current selected type is empty, default to first activity
            if (!state.exerciseType && list.length) {
                setState({ ...state, exerciseType: list[0] });
            }
        } catch (err) {
            console.error('Failed to fetch activities', err);
        }
    };

    const openAddModal = () => setShowAddModal(true);
    const closeAddModal = () => { 
        setShowAddModal(false); 
        setNewActivityName(''); 
        setNewActivityIcon('');
        setNewActivityError('');
        setSuggestedActivities([]);
        setShowIconsPicker(false);
        setIconsSearchQuery('');
    };

    // Predefined icons for selection in the modal
    const predefinedIcons = [
        { key: 'Running', comp: DirectionsRunIcon },
        { key: 'Cycling', comp: BikeIcon },
        { key: 'Swimming', comp: PoolIcon },
        { key: 'Gym', comp: FitnessCenterIcon },
        { key: 'Yoga', comp: SpaIcon }
    ];

    const handleSelectPredefinedIcon = (key) => {
        setNewActivityIcon(`pre:${key}`);
    };

    const handleSelectFromAllIcons = (key) => {
        setNewActivityIcon(`pre:${key}`);
        setShowIconsPicker(false);
        setIconsSearchQuery('');
    };

    // Filter icons based on search query
    const filteredIcons = allMaterialIcons.filter(icon =>
        icon.label.toLowerCase().includes(iconsSearchQuery.toLowerCase()) ||
        icon.key.toLowerCase().includes(iconsSearchQuery.toLowerCase())
    );

    // Handle activity name input and show dropdown suggestions
    const handleActivityNameChange = (val) => {
        setNewActivityName(val);
        if (val.trim()) {
            // Filter activities that match the input (case-insensitive)
            const filtered = activities.filter(a => a.toLowerCase().includes(val.toLowerCase()));
            setSuggestedActivities(filtered);
        } else {
            setSuggestedActivities([]);
        }
        setNewActivityError(''); // Clear error when user types
    };

    // Handle selecting a suggestion from dropdown
    const handleSelectSuggestion = (name) => {
        setNewActivityName(name);
        setSuggestedActivities([]);
    };

    // Handle delete activity
    const handleDeleteActivity = async () => {
        try {
            const name = newActivityName.trim();
            if (!name) {
                setNewActivityError('Please enter an activity name to delete');
                return;
            }
            if (!activities.includes(name)) {
                setNewActivityError('Activity not found in list');
                return;
            }

            await deleteActivity(name);
            await fetchActivities();
            setNewActivityName('');
            setSuggestedActivities([]);
            setNewActivityError('');
        } catch (err) {
            console.error('Failed to delete activity', err);
            setNewActivityError('Failed to delete activity');
        }
    };

    const handleAddActivity = async () => {
        try {
            const name = newActivityName.trim();
            if (!name) {
                setNewActivityError('Activity name is required');
                return;
            }
            // Prevent duplicate names client-side
            if (activities.includes(name)) {
                setNewActivityError('That activity already exists');
                return;
            }

            const payload = { name, icon: newActivityIcon };
            const res = await addActivity(payload);
            if (res && res.status === 409) {
                setNewActivityError('That activity already exists');
                return;
            }

            await fetchActivities();
            closeAddModal();
        } catch (err) {
            if (err.response && err.response.status === 409) {
                setNewActivityError('That activity already exists');
                return;
            }
            console.error('Failed to add activity', err);
            setNewActivityError('Failed to add activity');
        }
    };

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
                    <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'12px'}}>
                        <h2 className="card-title" style={{margin:0}}>Track Your Activity</h2>
                        <a className="add-activity-link" onClick={openAddModal} style={{cursor:'pointer',color:'#fff'}}>Add/Delete Activity</a>
                    </div>

                    <Form onSubmit={onSubmit} className="tracking-form"> 
                        
                        {/* Exercise Type Grid (Now rendered dynamically) */}
                        <div className="exercise-types-grid">
                            {(activitiesFull.length ? activitiesFull : icons.map(i=>({ name: i.type, icon: '' }))).map((act) => {
                                const name = act.name || act;
                                // find the activity object if we have full data
                                const activityData = activitiesFull.find(a => a.name === name) || act;
                                const iconVal = activityData.icon || '';
                                const isPredefined = typeof iconVal === 'string' && iconVal.startsWith('pre:');
                                
                                let IconComp = FitnessCenterIcon;
                                if (isPredefined) {
                                    const iconKey = iconVal.replace('pre:', '');
                                    IconComp = iconMap[iconKey] || FitnessCenterIcon;
                                } else if (iconVal) {
                                    IconComp = null;
                                } else {
                                    IconComp = iconMap[name] || FitnessCenterIcon;
                                }
                                return (
                                    <div 
                                        key={name}
                                        className={`exercise-option ${state.exerciseType === name ? 'selected-icon' : ''}`} 
                                        onClick={() => setState({ ...state, exerciseType: name })}
                                    >
                                        {isPredefined && IconComp ? (
                                            React.createElement(IconComp, { className: 'exercise-icon' })
                                        ) : iconVal && !isPredefined ? (
                                            <img src={iconVal} alt={name} className="exercise-icon-img" />
                                        ) : (
                                            IconComp ? React.createElement(IconComp, { className: 'exercise-icon' }) : null
                                        )}
                                        <p>{name}</p>
                                    </div>
                                );
                            })}
                        </div>

                        <Modal show={showAddModal} onHide={closeAddModal} centered className="add-activity-modal">
                            <Modal.Header closeButton>
                                <Modal.Title>Add Activity</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>
                                <Form.Group className="form-group mb-3">
                                    <Form.Label>Activity name</Form.Label>
                                    <Form.Control 
                                        value={newActivityName} 
                                        onChange={(e)=>handleActivityNameChange(e.target.value)} 
                                        placeholder="e.g., Hiking" 
                                    />
                                    {suggestedActivities.length > 0 && (
                                        <div className="activity-suggestions-dropdown">
                                            {suggestedActivities.map(actName => (
                                                <div key={actName} className="suggestion-item" onClick={() => handleSelectSuggestion(actName)}>
                                                    {actName}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </Form.Group>

                                <Form.Group>
                                    <Form.Label>Select Icon (Optional)</Form.Label>
                                    <div className="icon-preview-container">
                                        {newActivityIcon && newActivityIcon.startsWith('pre:') ? (
                                            (() => {
                                                const iconKey = newActivityIcon.replace('pre:', '');
                                                const IconComp = iconMap[iconKey];
                                                return IconComp ? React.createElement(IconComp, { className: 'icon-preview' }) : null;
                                            })()
                                        ) : newActivityIcon && !newActivityIcon.startsWith('pre:') ? (
                                            <img src={newActivityIcon} alt="preview" className="icon-preview" />
                                        ) : null}
                                    </div>

                                    <div className="predefined-icons-grid">
                                        {predefinedIcons.map(ic => {
                                            const Comp = ic.comp;
                                            const selected = newActivityIcon === `pre:${ic.key}`;
                                            return (
                                                <div key={ic.key} className={`pre-icon ${selected ? 'selected-pre' : ''}`} onClick={() => handleSelectPredefinedIcon(ic.key)}>
                                                    {React.createElement(Comp, { className: 'pre-icon-comp' })}
                                                    <div className="pre-icon-label">{ic.key}</div>
                                                </div>
                                            );
                                        })}
                                        <div className="pre-icon more-icon-btn" onClick={() => setShowIconsPicker(true)} style={{cursor: 'pointer', backgroundColor: 'rgba(77,181,244,0.15)', border: '2px dashed #4DB5F4'}}>
                                            <div style={{fontSize: '32px', fontWeight: 'bold', color: '#4DB5F4'}}>+</div>
                                            <div className="pre-icon-label" style={{color: '#4DB5F4', fontWeight: '600'}}>More</div>
                                        </div>
                                    </div>
                                    {newActivityError && <div className="text-danger" style={{marginTop:8}}>{newActivityError}</div>}
                                </Form.Group>
                            </Modal.Body>
                            <Modal.Footer>
                                <Button variant="secondary" onClick={closeAddModal}>Close</Button>
                                <Button 
                                    variant="danger" 
                                    onClick={handleDeleteActivity}
                                    disabled={!newActivityName.trim() || !activities.includes(newActivityName.trim())}
                                >
                                    Delete
                                </Button>
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddActivity}
                                    disabled={activities.length >= 10}
                                >
                                    Add
                                </Button>
                            </Modal.Footer>
                            {activities.length >= 10 && (
                                <div style={{
                                    backgroundColor: '#1f1f1f',
                                    borderTop: '1px solid #444',
                                    padding: '12px 20px',
                                    textAlign: 'center',
                                    color: '#F44D7C',
                                    fontSize: '0.9rem',
                                    fontWeight: '500'
                                }}>
                                    Activities cannot be added after 10 activity addition
                                </div>
                            )}
                        </Modal>

                        {/* Icons Picker Modal */}
                        <Modal show={showIconsPicker} onHide={() => setShowIconsPicker(false)} size="lg" centered className="add-activity-modal">
                            <Modal.Header closeButton>
                                <Modal.Title>Select Icon from All Available Icons</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>
                                <Form.Control 
                                    type="text"
                                    placeholder="Search icons (e.g., running, bike, yoga...)"
                                    value={iconsSearchQuery}
                                    onChange={(e) => setIconsSearchQuery(e.target.value)}
                                    style={{marginBottom: '20px'}}
                                />
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
                                    gap: '15px',
                                    maxHeight: '400px',
                                    overflowY: 'auto',
                                    padding: '10px'
                                }}>
                                    {filteredIcons.length > 0 ? (
                                        filteredIcons.map(icon => {
                                            const Comp = icon.comp;
                                            const selected = newActivityIcon === `pre:${icon.key}`;
                                            return (
                                                <div 
                                                    key={icon.key} 
                                                    onClick={() => handleSelectFromAllIcons(icon.key)}
                                                    style={{
                                                        border: selected ? '2px solid #4DB5F4' : '1px solid #444',
                                                        borderRadius: '8px',
                                                        padding: '10px',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        backgroundColor: selected ? 'rgba(77,181,244,0.1)' : 'transparent',
                                                        transition: 'all 0.2s',
                                                        minHeight: '100px'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = 'rgba(77,181,244,0.05)';
                                                        e.currentTarget.style.borderColor = '#4DB5F4';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.backgroundColor = selected ? 'rgba(77,181,244,0.1)' : 'transparent';
                                                        e.currentTarget.style.borderColor = selected ? '#4DB5F4' : '#444';
                                                    }}
                                                >
                                                    {React.createElement(Comp, { style: {fontSize: '40px', color: '#ccc', marginBottom: '8px'} })}
                                                    <div style={{fontSize: '0.7rem', color: '#aaa', textAlign: 'center', wordBreak: 'break-word'}}>
                                                        {icon.label}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div style={{gridColumn: '1 / -1', textAlign: 'center', color: '#aaa', padding: '20px'}}>
                                            No icons found
                                        </div>
                                    )}
                                </div>
                            </Modal.Body>
                            <Modal.Footer>
                                <Button variant="secondary" onClick={() => setShowIconsPicker(false)}>Close</Button>
                            </Modal.Footer>
                        </Modal>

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
