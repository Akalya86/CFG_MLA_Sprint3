// WebRTC Signaling Service for Go Live Video Sessions
// This service handles the exchange of WebRTC offer/answer messages

class WebRTCSignalingService {
    constructor() {
        // Store active sessions with their peer connections
        this.sessions = {};
        // ICE servers for NAT traversal
        this.iceServers = [
            { urls: ['stun:stun.l.google.com:19302'] },
            { urls: ['stun:stun1.l.google.com:19302'] },
        ];
    }

    /**
     * Create or get a session
     */
    getOrCreateSession(sessionCode) {
        if (!this.sessions[sessionCode]) {
            this.sessions[sessionCode] = {
                code: sessionCode,
                host: null,
                participants: {},
                messages: [], // Store offer/answer messages for later retrieval
            };
        }
        return this.sessions[sessionCode];
    }

    /**
     * Register host in session
     */
    registerHost(sessionCode, hostId) {
        const session = this.getOrCreateSession(sessionCode);
        session.host = {
            id: hostId,
            joinedAt: new Date(),
            peerConnections: {},
        };
        console.log(`Host ${hostId} registered for session ${sessionCode}`);
        return session;
    }

    /**
     * Register participant in session
     */
    registerParticipant(sessionCode, participantId, participantName) {
        const session = this.getOrCreateSession(sessionCode);
        session.participants[participantId] = {
            id: participantId,
            name: participantName,
            joinedAt: new Date(),
            peerConnection: null,
            iceCandidates: [],
        };
        console.log(`Participant ${participantId} (${participantName}) joined session ${sessionCode}`);
        return session;
    }

    /**
     * Store WebRTC offer for host to host
     */
    storeHostOffer(sessionCode, offer) {
        const session = this.getOrCreateSession(sessionCode);
        session.messages.push({
            type: 'host-offer',
            offer: offer,
            timestamp: new Date(),
        });
    }

    /**
     * Store WebRTC answer from participant
     */
    storeParticipantAnswer(sessionCode, participantId, answer) {
        const session = this.getOrCreateSession(sessionCode);
        session.messages.push({
            type: 'participant-answer',
            participantId: participantId,
            answer: answer,
            timestamp: new Date(),
        });
    }

    /**
     * Get messages for a specific participant
     */
    getMessagesForParticipant(sessionCode, participantId) {
        const session = this.getOrCreateSession(sessionCode);
        const result = {
            offer: null,
            iceCandidates: [],
        };

        for (const msg of session.messages) {
            if (msg.type === 'host-offer' && !result.offer) {
                result.offer = msg.offer;
            }
            if (msg.type === 'host-ice' && msg.participantId === participantId) {
                result.iceCandidates.push(msg.candidate);
            }
        }

        return result;
    }

    /**
     * Add ICE candidate from host or participant
     */
    addICECandidate(sessionCode, senderIdOrParticipantId, candidate, isFromHost = false) {
        const session = this.getOrCreateSession(sessionCode);
        
        if (isFromHost) {
            // Host's ICE candidates for participants
            session.messages.push({
                type: 'host-ice',
                participantId: senderIdOrParticipantId,
                candidate: candidate,
                timestamp: new Date(),
            });
        } else {
            // Participant's ICE candidates
            if (session.participants[senderIdOrParticipantId]) {
                session.participants[senderIdOrParticipantId].iceCandidates.push(candidate);
                
                // Also add to messages for host to retrieve
                session.messages.push({
                    type: 'participant-ice',
                    participantId: senderIdOrParticipantId,
                    candidate: candidate,
                    timestamp: new Date(),
                });
            }
        }
    }

    /**
     * Get ICE candidates for participant
     */
    getICECandidates(sessionCode, participantId) {
        const session = this.getOrCreateSession(sessionCode);
        if (session.participants[participantId]) {
            return session.participants[participantId].iceCandidates;
        }
        return [];
    }

    /**
     * Get all participants in session (for host)
     */
    getSessionParticipants(sessionCode) {
        const session = this.getOrCreateSession(sessionCode);
        return Object.values(session.participants);
    }

    /**
     * End session and cleanup
     */
    endSession(sessionCode) {
        if (this.sessions[sessionCode]) {
            delete this.sessions[sessionCode];
            console.log(`Session ${sessionCode} ended`);
        }
    }
}

// Export singleton instance
export const webrtcSignaling = new WebRTCSignalingService();

/**
 * Utility function to create a peer connection
 */
export const createPeerConnection = (iceServers) => {
    const config = {
        iceServers: iceServers || [
            { urls: ['stun:stun.l.google.com:19302'] },
            { urls: ['stun:stun1.l.google.com:19302'] },
        ],
    };

    try {
        const peerConnection = new RTCPeerConnection(config);

        // Handle connection state changes
        peerConnection.onconnectionstatechange = () => {
            console.log('Connection state:', peerConnection.connectionState);
        };

        peerConnection.oniceconnectionstatechange = () => {
            console.log('ICE connection state:', peerConnection.iceConnectionState);
        };

        peerConnection.onsignalingstatechange = () => {
            console.log('Signaling state:', peerConnection.signalingState);
        };

        return peerConnection;
    } catch (error) {
        console.error('Error creating peer connection:', error);
        return null;
    }
};

/**
 * Utility function to add local stream to peer connection
 */
export const addLocalStreamToPeerConnection = (peerConnection, localStream) => {
    if (!localStream) {
        console.warn('No local stream provided');
        return;
    }

    try {
        localStream.getTracks().forEach(track => {
            peerConnection.addTrack(track, localStream);
        });
        console.log('Local stream added to peer connection');
    } catch (error) {
        console.error('Error adding local stream:', error);
    }
};

/**
 * Utility function to handle remote stream
 */
export const handleRemoteStream = (peerConnection, onRemoteStream) => {
    peerConnection.ontrack = (event) => {
        console.log('Remote track received:', event.track.kind);
        if (onRemoteStream) {
            onRemoteStream(event.streams[0]);
        }
    };

    // Also handle addstream (deprecated but still used in some browsers)
    peerConnection.onaddstream = (event) => {
        console.log('Remote stream added');
        if (onRemoteStream) {
            onRemoteStream(event.stream);
        }
    };
};

/**
 * Create offer for initiator (host)
 */
export const createOffer = async (peerConnection) => {
    try {
        const offer = await peerConnection.createOffer({
            offerToReceiveAudio: true,
            offerToReceiveVideo: true,
        });
        await peerConnection.setLocalDescription(offer);
        console.log('Offer created');
        return offer;
    } catch (error) {
        console.error('Error creating offer:', error);
        return null;
    }
};

/**
 * Create answer for answerer (participant)
 */
export const createAnswer = async (peerConnection, offer) => {
    try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        console.log('Answer created');
        return answer;
    } catch (error) {
        console.error('Error creating answer:', error);
        return null;
    }
};

/**
 * Set remote description (answer)
 */
export const setRemoteAnswer = async (peerConnection, answer) => {
    try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
        console.log('Remote answer set');
    } catch (error) {
        console.error('Error setting remote answer:', error);
    }
};

/**
 * Add ICE candidate
 */
export const addICECandidate = async (peerConnection, candidate) => {
    try {
        if (candidate) {
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            console.log('ICE candidate added');
        }
    } catch (error) {
        console.error('Error adding ICE candidate:', error);
    }
};
