
import React, { useState, useRef, useEffect } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { trackExercise, sendVideoInvitations } from '../api';
import { webrtcSignaling, createPeerConnection, addLocalStreamToPeerConnection, handleRemoteStream, createOffer, addICECandidate, setRemoteAnswer } from '../services/WebRTCSignalingService';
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
    const [showGoLiveModal, setShowGoLiveModal] = useState(false);
    const [videoSessionTitle, setVideoSessionTitle] = useState('');
    const [invitedUsers, setInvitedUsers] = useState([]);
    const [currentInviteEmail, setCurrentInviteEmail] = useState('');
    const [goLiveMessage, setGoLiveMessage] = useState('');
    const [goLiveError, setGoLiveError] = useState('');
    const [isVideoSessionActive, setIsVideoSessionActive] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [sessionCode, setSessionCode] = useState('');
    const [joinedParticipants, setJoinedParticipants] = useState([]);
    const [invitationLink, setInvitationLink] = useState('');
    const [invitationSent, setInvitationSent] = useState(false);
    const [participantStreams, setParticipantStreams] = useState({});
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const peerConnectionsRef = useRef({});
    const hostIdRef = useRef(null);

    const navigate = useNavigate(); // Initialize useNavigate for tab switching

    // Start camera when video session is active
    useEffect(() => {
        if (isVideoSessionActive && videoRef.current && !streamRef.current) {
            const startCamera = async () => {
                try {
                    console.log('🎥 Requesting camera access...');
                    const stream = await navigator.mediaDevices.getUserMedia({
                        video: { 
                            width: { ideal: 1280 }, 
                            height: { ideal: 720 },
                            facingMode: 'user'
                        },
                        audio: true,
                    });
                    console.log('✅ Camera stream obtained:', stream);
                    
                    // Ensure video element exists and set stream
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        console.log('✅ Stream assigned to video element');
                        
                        // Ensure video plays
                        videoRef.current.play()
                            .then(() => console.log('✅ Video playing'))
                            .catch(err => console.error('❌ Play error:', err));
                        
                        streamRef.current = stream;
                    } else {
                        console.error('❌ Video ref is null!');
                    }

                    // Register as host in the signaling service
                    const hostId = `host_${Date.now()}`;
                    hostIdRef.current = hostId;
                    webrtcSignaling.registerHost(sessionCode, hostId);

                    // Poll for new participants and create offers
                    const pollInterval = setInterval(() => {
                        const participants = webrtcSignaling.getSessionParticipants(sessionCode);
                        
                        participants.forEach(participant => {
                            // If we haven't created a peer connection for this participant yet
                            if (!peerConnectionsRef.current[participant.id]) {
                                createOfferForParticipant(participant.id, stream);
                            }
                        });

                        // Update joined participants list
                        setJoinedParticipants(participants.map(p => ({ id: p.id, name: p.name })));
                    }, 2000);

                    return () => clearInterval(pollInterval);
                } catch (error) {
                    console.error('❌ Error accessing camera:', error);
                    alert('Unable to access your camera. Please check:\n1. Camera permissions in browser\n2. Camera is not in use by another app\n3. Browser is up to date');
                }
            };
            startCamera();
        }

        return () => {
            // Cleanup: stop camera when session ends
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            // Close all peer connections
            Object.values(peerConnectionsRef.current).forEach(pc => {
                if (pc) pc.close();
            });
            peerConnectionsRef.current = {};
        };
    }, [isVideoSessionActive, sessionCode]);

    // Create and send offer to participant
    const createOfferForParticipant = async (participantId, stream) => {
        try {
            const pc = createPeerConnection(webrtcSignaling.iceServers);
            if (!pc) return;

            // Add local stream
            addLocalStreamToPeerConnection(pc, stream);

            // Handle remote stream from participant
            handleRemoteStream(pc, (remoteStream) => {
                console.log(`Received stream from participant ${participantId}`);
                setParticipantStreams(prev => ({
                    ...prev,
                    [participantId]: remoteStream
                }));
            });

            // Handle ICE candidates from host
            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    webrtcSignaling.addICECandidate(sessionCode, participantId, event.candidate, true);
                }
            };

            // Create and send offer
            const offer = await createOffer(pc);
            if (offer) {
                webrtcSignaling.storeHostOffer(sessionCode, offer);
                console.log(`Offer created for participant ${participantId}`);
            }

            peerConnectionsRef.current[participantId] = pc;

            // Poll for participant's answer
            const answerPollInterval = setInterval(async () => {
                try {
                    const messages = webrtcSignaling.sessions[sessionCode]?.messages || [];
                    const answerMsg = messages.find(msg => 
                        msg.type === 'participant-answer' && msg.participantId === participantId
                    );

                    if (answerMsg && !pc.currentRemoteDescription) {
                        console.log(`Received answer from participant ${participantId}`);
                        await setRemoteAnswer(pc, answerMsg.answer);
                        clearInterval(answerPollInterval);
                    }

                    // Get and add participant's ICE candidates
                    const participantIceCandidates = messages.filter(msg =>
                        msg.type === 'participant-ice' && msg.participantId === participantId
                    );

                    for (const iceMsg of participantIceCandidates) {
                        try {
                            await pc.addIceCandidate(new RTCIceCandidate(iceMsg.candidate));
                        } catch (e) {
                            console.log('Could not add ICE candidate', e);
                        }
                    }
                } catch (error) {
                    console.error('Error handling answer:', error);
                }
            }, 500);

            // Store cleanup interval reference
            if (!peerConnectionsRef.current._pollIntervals) {
                peerConnectionsRef.current._pollIntervals = [];
            }
            peerConnectionsRef.current._pollIntervals.push(answerPollInterval);
        } catch (error) {
            console.error('Error creating offer:', error);
        }
    };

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
            {/* Video Conference Interface */}
            {isVideoSessionActive ? (
                <div className="video-conference-container">
                    {/* Header with Session Title and End Call Button */}
                    <div className="video-header">
                        <div className="header-left">
                            <h2 className="video-session-title">{videoSessionTitle}</h2>
                            <div className="session-code-display">
                                Session Code: <strong>{sessionCode}</strong>
                            </div>
                            {invitationSent && (
                                <div className="invitation-status">
                                    ✓ Invitations sent to {invitedUsers.length} user(s)
                                </div>
                            )}
                        </div>
                        <Button
                            variant="danger"
                            onClick={() => {
                                setIsVideoSessionActive(false);
                                setVideoSessionTitle('');
                                setSessionCode('');
                                setInvitationLink('');
                                setInvitationSent(false);
                                setJoinedParticipants([]);
                                setInvitedUsers([]);
                                setCurrentInviteEmail('');
                                setGoLiveError('');
                                setIsMuted(false);
                                setIsCameraOff(false);
                            }}
                            className="end-call-btn"
                        >
                            End Call
                        </Button>
                    </div>

                    {/* Invitation Notification - Shows session code and link for invited users */}
                    {invitationSent && (
                        <div className="invitation-notification">
                            <div className="notification-content">
                                <h4>📧 Session Invitations Sent</h4>
                                <p><strong>Session Code:</strong> <span className="code-badge">{sessionCode}</span></p>
                                <p><strong>Invited Users:</strong> {invitedUsers.join(', ')}</p>
                                <p className="notification-note">Invitations have been sent. Users can join using the session code or invitation link.</p>
                            </div>
                        </div>
                    )}

                    {/* Video Grid */}
                    <div className="video-grid">
                        {/* Host/Current User Video - Main feed */}
                        <div className="video-feed main-video">
                            {isCameraOff ? (
                                <div className={`video-placeholder camera-off`}>
                                    <div className="camera-off-message">
                                        <p>Camera Off</p>
                                    </div>
                                </div>
                            ) : (
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    muted
                                    className="video-placeholder video-stream"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            )}
                            <div className="video-label">
                                <span className="user-name">{currentUser} (You)</span>
                                <span className="mic-status">{isMuted ? '🔇 Muted' : '🔊 Unmuted'}</span>
                            </div>
                        </div>

                        {/* Invited Users - Participant feeds */}
                        {invitedUsers.map((email, idx) => {
                            const participantId = `participant_${idx}`;
                            const hasStream = participantStreams[participantId];
                            return (
                                <div key={idx} className="video-feed participant-video">
                                    {hasStream ? (
                                        <>
                                            <video
                                                autoPlay
                                                className="video-stream-participant"
                                                ref={el => {
                                                    if (el && participantStreams[participantId]) {
                                                        el.srcObject = participantStreams[participantId];
                                                    }
                                                }}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        </>
                                    ) : (
                                        <div className="video-placeholder">
                                            <div className="video-content">
                                                <span className="participant-icon">👤</span>
                                            </div>
                                        </div>
                                    )}
                                    <div className="video-label">
                                        <span className="user-name">{email.split('@')[0]}</span>
                                        <span className={`connection-status ${hasStream ? 'connected' : 'waiting'}`}>
                                            {hasStream ? '🟢 Connected' : '🔴 Waiting...'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Empty participant slots if less than 4 users */}
                        {invitedUsers.length < 3 && Array(Math.max(0, 3 - invitedUsers.length)).fill(null).map((_, idx) => (
                            <div key={`empty-${idx}`} className="video-feed participant-video empty-slot">
                                <div className="video-placeholder">
                                    <div className="video-content">
                                        <span className="empty-icon">+</span>
                                    </div>
                                </div>
                                <div className="video-label">
                                    <span className="user-name">Waiting for participant...</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Control Panel */}
                    <div className="video-controls">
                        <Button
                            variant={isMuted ? 'danger' : 'secondary'}
                            onClick={() => setIsMuted(!isMuted)}
                            className="control-btn"
                            title={isMuted ? 'Unmute' : 'Mute'}
                        >
                            {isMuted ? '🔇 Unmute' : '🔊 Mute'}
                        </Button>
                        <Button
                            variant={isCameraOff ? 'danger' : 'secondary'}
                            onClick={() => setIsCameraOff(!isCameraOff)}
                            className="control-btn"
                            title={isCameraOff ? 'Turn on Camera' : 'Turn off Camera'}
                        >
                            {isCameraOff ? '📷 Camera Off' : '📹 Camera On'}
                        </Button>
                        <Button
                            variant="info"
                            className="control-btn"
                            title="Share Screen"
                        >
                            🖥️ Share Screen
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() => {
                                setIsVideoSessionActive(false);
                                setVideoSessionTitle('');
                                setInvitedUsers([]);
                                setCurrentInviteEmail('');
                                setGoLiveError('');
                                setIsMuted(false);
                                setIsCameraOff(false);
                            }}
                            className="control-btn end-session-btn"
                        >
                            🛑 End Session
                        </Button>
                    </div>

                    {/* Session Info */}
                    <div className="session-info">
                        <p>Participants: {invitedUsers.length + 1} (You + {invitedUsers.length} invited)</p>
                    </div>
                </div>
            ) : (
                /* Original Track Exercise View */ 
            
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
                    {/* Updated Title with Go Live link */}
                    <div className="title-with-action">
                        <h2 className="card-title">Track Your Activity</h2>
                        <a className="go-live-link" onClick={() => setShowGoLiveModal(true)}>Go Live</a>
                    </div> 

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

                    {/* Go Live Video Class Modal */}
                    <Modal show={showGoLiveModal} onHide={() => {
                        setShowGoLiveModal(false);
                        setVideoSessionTitle('');
                        setInvitedUsers([]);
                        setCurrentInviteEmail('');
                        setGoLiveMessage('');
                        setGoLiveError('');
                    }} size="lg" centered className="go-live-modal">
                        <Modal.Header closeButton>
                            <Modal.Title>Go Live - Video Class Session</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            {/* Session Title */}
                            <Form.Group className="mb-3">
                                <Form.Label>Video Class Title</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="e.g., Morning Yoga Session, HIIT Training"
                                    value={videoSessionTitle}
                                    onChange={(e) => setVideoSessionTitle(e.target.value)}
                                />
                            </Form.Group>

                            {/* Invite Users Section */}
                            <Form.Group className="mb-3">
                                <Form.Label>Invite Users to Video Session</Form.Label>
                                <div className="invite-input-group">
                                    <Form.Control
                                        type="email"
                                        placeholder="Enter user email address"
                                        value={currentInviteEmail}
                                        onChange={(e) => setCurrentInviteEmail(e.target.value)}
                                    />
                                    <Button
                                        variant="primary"
                                        onClick={() => {
                                            if (currentInviteEmail.trim()) {
                                                setInvitedUsers([...invitedUsers, currentInviteEmail.trim()]);
                                                setCurrentInviteEmail('');
                                                setGoLiveError('');
                                            } else {
                                                setGoLiveError('Please enter a valid email');
                                            }
                                        }}
                                        className="invite-btn"
                                    >
                                        Add User
                                    </Button>
                                </div>
                            </Form.Group>

                            {/* Invited Users List */}
                            {invitedUsers.length > 0 && (
                                <Form.Group className="mb-3">
                                    <Form.Label>Invited Users ({invitedUsers.length})</Form.Label>
                                    <div className="invited-users-list">
                                        {invitedUsers.map((email, idx) => (
                                            <div key={idx} className="invited-user-item">
                                                <span>{email}</span>
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    onClick={() => setInvitedUsers(invitedUsers.filter((_, i) => i !== idx))}
                                                    className="remove-user-btn"
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </Form.Group>
                            )}

                            {goLiveError && <div className="alert alert-danger" role="alert">{goLiveError}</div>}
                            {goLiveMessage && <div className="alert alert-success" role="alert">{goLiveMessage}</div>}
                        </Modal.Body>
                        <Modal.Footer>
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setShowGoLiveModal(false);
                                    setVideoSessionTitle('');
                                    setInvitedUsers([]);
                                    setCurrentInviteEmail('');
                                    setGoLiveMessage('');
                                    setGoLiveError('');
                                }}
                            >
                                Close
                            </Button>
                            <Button
                                variant="success"
                                onClick={async () => {
                                    if (!videoSessionTitle.trim()) {
                                        setGoLiveError('Please enter a class title');
                                        return;
                                    }
                                    // Generate session code and send invitations
                                    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
                                    const link = `/join-session/${code}`;
                                    setSessionCode(code);
                                    setInvitationLink(link);
                                    
                                    // Send actual invitations via API
                                    if (invitedUsers.length > 0) {
                                        try {
                                            const response = await sendVideoInvitations(code, videoSessionTitle, invitedUsers);
                                            console.log('✅ Invitations sent successfully:', response.data);
                                            setInvitationSent(true);
                                            setGoLiveMessage(`✅ Invitations sent to ${invitedUsers.length} user(s)!`);
                                        } catch (error) {
                                            console.error('❌ Error sending invitations:', error);
                                            setGoLiveMessage(`⚠️ Session started but email sending failed. Share code manually: ${code}`);
                                            setInvitationSent(true);
                                        }
                                    }
                                    
                                    // Start the video session
                                    setIsVideoSessionActive(true);
                                    setShowGoLiveModal(false);
                                    setJoinedParticipants([]);
                                }}
                                className="go-live-btn"
                            >
                                Start Video Session
                            </Button>
                        </Modal.Footer>
                    </Modal>
                </div>
            </div>
            )}
        </div>
    );
};

export default TrackExerciseNew;
