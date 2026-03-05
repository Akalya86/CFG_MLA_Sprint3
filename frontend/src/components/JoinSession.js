import React, { useState, useRef, useEffect } from 'react';
import { Button, Form, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './JoinSession.css';
import { webrtcSignaling, createPeerConnection, addLocalStreamToPeerConnection, handleRemoteStream, createAnswer, setRemoteAnswer, addICECandidate } from '../services/WebRTCSignalingService';

const JoinSession = () => {
    const { sessionCode: paramSessionCode } = useParams();
    const navigate = useNavigate();
    const [sessionCode, setSessionCode] = useState(paramSessionCode || '');
    const [userName, setUserName] = useState('');
    const [hasJoined, setHasJoined] = useState(false);
    const [cameraOn, setCameraOn] = useState(true);
    const [micOn, setMicOn] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [hostInfo, setHostInfo] = useState(null);
    const [sessionUsers, setSessionUsers] = useState([]);
    const [hostVideoStream, setHostVideoStream] = useState(null);
    const videoRef = useRef(null);
    const hostVideoRef = useRef(null);
    const streamRef = useRef(null);
    const peerConnectionRef = useRef(null);
    const participantIdRef = useRef(null);

    // Start camera preview when component loads
    useEffect(() => {
        startCameraPreview();
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
        };
    }, []);

    const startCameraPreview = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: true,
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
            }
        } catch (error) {
            console.error('Error accessing camera:', error);
            setError('Unable to access your camera. Please check permissions.');
        }
    };

    const handleJoinSession = async () => {
        setError('');
        setSuccess('');

        if (!sessionCode.trim()) {
            setError('Please enter a session code');
            return;
        }

        if (!userName.trim()) {
            setError('Please enter your name');
            return;
        }

        // Validate session code format (6 alphanumeric characters)
        const sessionCodeUpper = sessionCode.toUpperCase();
        if (!/^[A-Z0-9]{6}$/.test(sessionCodeUpper)) {
            setError(`Invalid session code format. Must be 6 characters (letters and numbers only).`);
            return;
        }

        try {
            // Generate unique participant ID
            const participantId = `participant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            participantIdRef.current = participantId;

            // Register with signaling service
            webrtcSignaling.registerParticipant(sessionCodeUpper, participantId, userName);

            // Create peer connection
            const pc = createPeerConnection(webrtcSignaling.iceServers);
            if (!pc) {
                setError('Failed to create peer connection');
                return;
            }

            // Add local stream to peer connection
            addLocalStreamToPeerConnection(pc, streamRef.current);

            // Handle remote stream from host
            handleRemoteStream(pc, (remoteStream) => {
                console.log('Received host stream');
                if (hostVideoRef.current) {
                    hostVideoRef.current.srcObject = remoteStream;
                    setHostVideoStream(remoteStream);
                }
            });

            // Handle ICE candidates
            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    webrtcSignaling.addICECandidate(sessionCodeUpper, participantId, event.candidate);
                }
            };

            peerConnectionRef.current = pc;

            // Simulate host info and other participants
            const mockHostInfo = {
                name: 'Instructor John',
                sessionTitle: 'Morning Yoga Class',
                duration: '45 mins',
            };

            const mockSessionUsers = [
                { id: 1, name: 'Instructor John', role: 'host', status: 'online' },
                { id: 2, name: 'Sarah', role: 'participant', status: 'online' },
                { id: 3, name: 'Mike', role: 'participant', status: 'online' },
            ];

            setHostInfo(mockHostInfo);
            setSessionUsers(mockSessionUsers);
            setHasJoined(true);
            setSuccess(`Successfully joined session "${mockHostInfo.sessionTitle}"!`);

            // Log connection info
            console.log(`Participant ${participantId} (${userName}) joined session ${sessionCodeUpper}`);

            // Poll for host offer and handle WebRTC signaling
            const pollInterval = setInterval(async () => {
                try {
                    const messages = webrtcSignaling.getMessagesForParticipant(sessionCodeUpper, participantId);
                    
                    if (messages && messages.offer && !peerConnectionRef.current.currentRemoteDescription) {
                        console.log('Received offer from host');
                        
                        // Set remote description (host's offer)
                        await peerConnectionRef.current.setRemoteDescription(
                            new RTCSessionDescription(messages.offer)
                        );
                        
                        // Create answer
                        const answer = await createAnswer(peerConnectionRef.current, messages.offer);
                        if (answer) {
                            webrtcSignaling.storeParticipantAnswer(sessionCode.toUpperCase(), participantId, answer);
                            console.log('Answer sent to host');
                        }
                    }

                    // Get and add any ICE candidates from host
                    if (messages && messages.iceCandidates && messages.iceCandidates.length > 0) {
                        for (const candidate of messages.iceCandidates) {
                            try {
                                await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
                            } catch (e) {
                                console.log('Could not add ICE candidate', e);
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error handling WebRTC signaling:', error);
                }
            }, 1000);

            // Cleanup polling on unmount or session end
            return () => clearInterval(pollInterval);

        } catch (err) {
            console.error('Error joining session:', err);
            setError('Failed to join session. Please try again.');
        }
    };

    const handleLeaveSession = () => {
        setHasJoined(false);
        setHostInfo(null);
        setSessionUsers([]);
        setSuccess('');
        setSessionCode('');
        setUserName('');
        setCameraOn(true);
        setMicOn(true);
    };

    if (hasJoined && hostInfo) {
        // Participant view - in active session
        return (
            <div className="join-session-container active-session">
                <div className="participant-header">
                    <div className="participant-header-left">
                        <h2 className="session-title-participant">{hostInfo.sessionTitle}</h2>
                        <p className="session-info-text">Session Code: <strong>{sessionCode.toUpperCase()}</strong></p>
                    </div>
                    <Button
                        variant="danger"
                        onClick={handleLeaveSession}
                        className="leave-session-btn"
                    >
                        Leave Session
                    </Button>
                </div>

                <div className="participant-video-grid">
                    {/* Host Video Feed */}
                    <div className="participant-video-feed host-feed">
                        {hostVideoStream ? (
                            <video
                                ref={hostVideoRef}
                                autoPlay
                                className="video-stream-participant"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        ) : (
                            <div className="video-placeholder host-placeholder">
                                <div className="video-content">
                                    <span className="instructor-icon">👨‍🏫</span>
                                </div>
                            </div>
                        )}
                        <div className="video-label">
                            <span className="participant-name">
                                {hostInfo?.name || 'Host'} <span className="host-badge">(Host)</span>
                            </span>
                            <span className="status-badge">🟢 Live</span>
                        </div>
                    </div>

                    {/* Current User Video Feed */}
                    <div className="participant-video-feed own-feed">
                        {cameraOn ? (
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                className="video-stream-participant"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        ) : (
                            <div className="video-placeholder camera-off-participant">
                                <div className="camera-off-message">
                                    <p>Camera Off</p>
                                </div>
                            </div>
                        )}
                        <div className="video-label">
                            <span className="participant-name">{userName} (You)</span>
                            <span className="status-badge">{micOn ? '🔊' : '🔇'}</span>
                        </div>
                    </div>

                    {/* Other Participants */}
                    {sessionUsers
                        .filter(u => u.role === 'participant')
                        .map(user => (
                            <div key={user.id} className="participant-video-feed other-feed">
                                <div className="video-placeholder">
                                    <div className="video-content">
                                        <span className="participant-icon">👤</span>
                                    </div>
                                </div>
                                <div className="video-label">
                                    <span className="participant-name">{user.name}</span>
                                    <span className="status-badge">{user.status === 'online' ? '🟢 Online' : '⚫ Offline'}</span>
                                </div>
                            </div>
                        ))}
                </div>

                {/* Control Panel */}
                <div className="participant-controls">
                    <Button
                        variant={micOn ? 'secondary' : 'danger'}
                        onClick={() => setMicOn(!micOn)}
                        className="control-btn-participant"
                    >
                        {micOn ? '🔊 Mute' : '🔇 Unmute'}
                    </Button>
                    <Button
                        variant={cameraOn ? 'secondary' : 'danger'}
                        onClick={() => setCameraOn(!cameraOn)}
                        className="control-btn-participant"
                    >
                        {cameraOn ? '📹 Camera On' : '📷 Camera Off'}
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleLeaveSession}
                        className="control-btn-participant leave-btn"
                    >
                        🛑 Leave
                    </Button>
                </div>

                {/* Participants List */}
                <div className="participants-panel">
                    <h4>Participants ({sessionUsers.length})</h4>
                    <div className="participants-list">
                        {sessionUsers.map(user => (
                            <div key={user.id} className="participant-item">
                                <span className="participant-avatar">
                                    {user.role === 'host' ? '👨‍🏫' : '👤'}
                                </span>
                                <span className="participant-details">
                                    <strong>{user.name}</strong>
                                    <span className="role-badge">{user.role}</span>
                                </span>
                                <span className={`status-dot ${user.status}`}></span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Join session form view
    return (
        <div className="join-session-container">
            <div className="join-session-card">
                <div className="join-header">
                    <h1 className="join-title">Join Video Session</h1>
                    <p className="join-subtitle">Enter your details to join a video class</p>
                </div>

                <div className="join-content">
                    {/* Camera Preview Section */}
                    <div className="camera-preview-section">
                        <h3 className="preview-title">Camera Preview</h3>
                        <div className="preview-container">
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                playsInline
                                className="preview-video"
                            />
                            <div className="preview-label">Your camera preview</div>
                        </div>
                        <div className="preview-controls">
                            <Button
                                variant={cameraOn ? 'secondary' : 'danger'}
                                onClick={() => setCameraOn(!cameraOn)}
                                className="preview-control-btn"
                            >
                                {cameraOn ? '📹 Camera On' : '📷 Camera Off'}
                            </Button>
                            <Button
                                variant={micOn ? 'secondary' : 'danger'}
                                onClick={() => setMicOn(!micOn)}
                                className="preview-control-btn"
                            >
                                {micOn ? '🔊 Mic On' : '🔇 Mic Off'}
                            </Button>
                        </div>
                    </div>

                    {/* Form Section */}
                    <div className="form-section">
                        {error && <Alert variant="danger">{error}</Alert>}
                        {success && <Alert variant="success">{success}</Alert>}

                        <Form.Group className="mb-3">
                            <Form.Label className="form-label-custom">Session Code</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g., AB3XY7"
                                value={sessionCode}
                                onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
                                className="form-control-custom"
                                maxLength="6"
                            />
                            <small className="form-text">
                                Enter the 6-character code provided in your invitation
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label className="form-label-custom">Your Name</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter your full name"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                className="form-control-custom"
                            />
                        </Form.Group>

                        <Button
                            variant="success"
                            onClick={handleJoinSession}
                            className="join-btn"
                        >
                            ✓ Join Session
                        </Button>
                    </div>
                </div>

                <div className="join-footer">
                    <p>
                        Don't have a session code?{' '}
                        <a href="/" className="back-link">
                            Go back to home
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default JoinSession;
