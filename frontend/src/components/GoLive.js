import React, { useState, useRef, useEffect } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { sendVideoInvitations } from '../api';
import { webrtcSignaling, createPeerConnection, addLocalStreamToPeerConnection, handleRemoteStream, createOffer, addICECandidate, setRemoteAnswer } from '../services/WebRTCSignalingService';
import 'bootstrap/dist/css/bootstrap.min.css';
import './GoLive.css';

const GoLive = ({ currentUser, onLogout }) => {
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
    const [invitationSent, setInvitationSent] = useState(false);
    const [participantStreams, setParticipantStreams] = useState({});
    
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const peerConnectionsRef = useRef({});
    const hostIdRef = useRef(null);

    // Handle muting and camera on/off
    useEffect(() => {
        if (streamRef.current) {
            streamRef.current.getAudioTracks().forEach(track => {
                track.enabled = !isMuted;
            });
        }
    }, [isMuted]);

    useEffect(() => {
        if (streamRef.current) {
            streamRef.current.getVideoTracks().forEach(track => {
                track.enabled = !isCameraOff;
            });
        }
    }, [isCameraOff]);

    // Start camera when video session is active
    useEffect(() => {
        if (isVideoSessionActive && !streamRef.current) {
            const startCamera = async () => {
                try {
                    console.log('🎥 Requesting camera access...');
                    
                    let stream;
                    try {
                        stream = await navigator.mediaDevices.getUserMedia({
                            video: { 
                                width: { ideal: 1280 }, 
                                height: { ideal: 720 },
                                facingMode: 'user'
                            },
                            audio: true,
                        });
                    } catch (err) {
                        // Fallback to basic constraints
                        console.warn('High-res constraints failed, trying basic constraints:', err.message);
                        stream = await navigator.mediaDevices.getUserMedia({
                            video: true,
                            audio: true,
                        });
                    }
                    
                    console.log('✅ Camera stream obtained:', stream);
                    console.log('📹 Video tracks:', stream.getVideoTracks().length);
                    console.log('🎤 Audio tracks:', stream.getAudioTracks().length);
                    
                    // Small delay to ensure ref is attached
                    await new Promise(resolve => setTimeout(resolve, 100));
                    
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        videoRef.current.playsinline = true; // Important for iOS
                        console.log('✅ Stream assigned to video element');
                        
                        // Wait for video to load metadata
                        videoRef.current.onloadedmetadata = async () => {
                            try {
                                console.log('✅ Video metadata loaded');
                                await videoRef.current.play();
                                console.log('✅ Video playing');
                            } catch (playErr) {
                                console.error('❌ Play error after metadata:', playErr);
                            }
                        };
                        
                        streamRef.current = stream;
                    } else {
                        console.error('❌ Video ref is null!');
                        // Clean up stream if we can't use it
                        stream.getTracks().forEach(track => track.stop());
                    }

                    // Register as host in the signaling service
                    const hostId = `host_${Date.now()}`;
                    hostIdRef.current = hostId;
                    webrtcSignaling.registerHost(sessionCode, hostId);

                    // Poll for new participants and create offers
                    const pollInterval = setInterval(() => {
                        const participants = webrtcSignaling.getSessionParticipants(sessionCode);
                        
                        participants.forEach(participant => {
                            if (!peerConnectionsRef.current[participant.id]) {
                                createOfferForParticipant(participant.id, stream);
                            }
                        });

                        setJoinedParticipants(participants.map(p => ({ id: p.id, name: p.name })));
                    }, 2000);

                    return () => clearInterval(pollInterval);
                } catch (error) {
                    console.error('❌ Error accessing camera:', error);
                    console.error('   Error name:', error.name);
                    console.error('   Error message:', error.message);
                    
                    let errorMessage = 'Unable to access your camera. Please check:\n1. Camera permissions in browser\n2. Camera is not in use by another app\n3. Browser is up to date';
                    
                    if (error.name === 'NotAllowedError') {
                        errorMessage = 'Camera permission denied. Please allow camera access and try again.';
                    } else if (error.name === 'NotFoundError') {
                        errorMessage = 'No camera device found. Please connect a camera.';
                    } else if (error.name === 'NotReadableError') {
                        errorMessage = 'Camera is being used by another application.';
                    }
                    
                    alert(errorMessage);
                    setIsVideoSessionActive(false);
                }
            };
            startCamera();
        }

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            Object.values(peerConnectionsRef.current).forEach(pc => {
                if (pc) pc.close();
            });
            peerConnectionsRef.current = {};
        };
    }, [isVideoSessionActive, sessionCode]);

    const createOfferForParticipant = async (participantId, stream) => {
        try {
            const pc = createPeerConnection(webrtcSignaling.iceServers);
            if (!pc) return;

            addLocalStreamToPeerConnection(pc, stream);

            handleRemoteStream(pc, (remoteStream) => {
                console.log(`Received stream from participant ${participantId}`);
                setParticipantStreams(prev => ({
                    ...prev,
                    [participantId]: remoteStream
                }));
            });

            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    webrtcSignaling.addICECandidate(sessionCode, participantId, event.candidate, true);
                }
            };

            const offer = await createOffer(pc);
            if (offer) {
                webrtcSignaling.storeHostOffer(sessionCode, offer);
                console.log(`Offer created for participant ${participantId}`);
            }

            peerConnectionsRef.current[participantId] = pc;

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

            if (!peerConnectionsRef.current._pollIntervals) {
                peerConnectionsRef.current._pollIntervals = [];
            }
            peerConnectionsRef.current._pollIntervals.push(answerPollInterval);
        } catch (error) {
            console.error('Error creating offer:', error);
        }
    };

    const handleEndSession = () => {
        setIsVideoSessionActive(false);
        setVideoSessionTitle('');
        setSessionCode('');
        setInvitationSent(false);
        setJoinedParticipants([]);
        setInvitedUsers([]);
        setCurrentInviteEmail('');
        setGoLiveError('');
        setIsMuted(false);
        setIsCameraOff(false);
    };

    return (
        <div className="go-live-page dark-bg">
            {isVideoSessionActive ? (
                // Video Conference Interface
                <div className="video-conference-container">
                   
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
                            onClick={handleEndSession}
                            className="end-call-btn"
                        >
                            End Call
                        </Button>
                    </div>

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
                        {/* Host Video - Main feed */}
                        <div className="video-feed main-video">
                            {isCameraOff ? (
                                <div className="video-placeholder camera-off">
                                    <div className="camera-off-message">
                                        <p>Camera Off</p>
                                    </div>
                                </div>
                            ) : (
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    muted
                                    playsInline
                                    className="video-placeholder video-stream"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            )}
                            <div className="video-label">
                                <span className="user-name">{currentUser?.username || 'You'} (You)</span>
                                <span className="mic-status">{isMuted ? '🔇 Muted' : '🔊 Unmuted'}</span>
                            </div>
                        </div>

                        {/* Participant Videos */}
                        {invitedUsers.map((email, idx) => {
                            const participantId = `participant_${idx}`;
                            const hasStream = participantStreams[participantId];
                            return (
                                <div key={idx} className="video-feed participant-video">
                                    {hasStream ? (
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

                        {/* Empty Slots */}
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

                    {/* Control Panel  */}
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
                            variant="danger"
                            onClick={handleEndSession}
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
                // Go Live Setup Form
                <div className="go-live-setup">
                    <div className="go-live-card">
                        <h2>📹 Go Live - Start a Video Session</h2>
                        
                        <Form className="go-live-form">
                            <Form.Group className="mb-3">
                                <Form.Label>Video Class Title</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="e.g., Morning Yoga Session, HIIT Training"
                                    value={videoSessionTitle}
                                    onChange={(e) => setVideoSessionTitle(e.target.value)}
                                />
                            </Form.Group>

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

                            <Button
                                variant="success"
                                size="lg"
                                onClick={async () => {
                                    if (!videoSessionTitle.trim()) {
                                        setGoLiveError('Please enter a class title');
                                        return;
                                    }
                                    
                                    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
                                    setSessionCode(code);
                                    
                                    if (invitedUsers.length > 0) {
                                        try {
                                            const response = await sendVideoInvitations(code, videoSessionTitle, invitedUsers);
                                            console.log('✅ Invitations sent successfully:', response.data);
                                            setInvitationSent(true);
                                            setGoLiveMessage(`✅ Invitations sent to ${invitedUsers.length} user(s)!`);
                                        } catch (error) {
                                            console.error('❌ Error sending invitations:', error.response?.data || error.message);
                                            // Start session anyway, but show that emails couldn't be sent
                                            setGoLiveMessage(`⚠️ Session started but email sending failed. Share code manually: ${code}`);
                                            setInvitationSent(true);
                                        }
                                    }
                                    
                                    setIsVideoSessionActive(true);
                                }}
                                className="go-live-btn"
                                block
                            >
                                🎬 Start Video Session
                            </Button>
                        </Form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GoLive;
