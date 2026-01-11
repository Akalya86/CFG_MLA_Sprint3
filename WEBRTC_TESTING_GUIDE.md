# WebRTC Video Streaming - Testing Guide

## Overview
The Go Live video conferencing feature now includes peer-to-peer WebRTC video streaming. Host and participants can see each other's live video feeds.

## How It Works

### For the Host (trackExerciseNew page):
1. Click "Go Live" link next to "Track Your Activity" title
2. Enter a video class title (e.g., "Morning Yoga Class")
3. Enter participant email addresses and click "Add User"
4. Click "Start Video Session" - this generates a 6-character session code
5. Camera activates and shows in the main video feed
6. Host's peer connections are created for each invited participant
7. Participant video streams appear in the grid as they join

### For Participants (JoinSession page):
1. Visit `/join-session` or click an invitation link
2. Enter the session code (provided by host)
3. Enter your name
4. Camera activates showing preview
5. Click "Join Session"
6. Host video appears (once connection establishes)
7. Your video is sent to the host and other participants

## Testing Steps

### Test 1: Single Browser Window (Same Machine)
**Setup:**
- Have the app running on http://localhost:3000 (or your dev server)

**Steps:**
1. **Host Setup:**
   - Go to Track Exercise page
   - Click "Go Live"
   - Enter class title: "Test Video Class"
   - Enter participant email: `test@example.com`
   - Click "Add User"
   - Click "Start Video Session"
   - Note the session code generated (e.g., AB3XY7)
   - You should see your camera video in main feed

2. **Participant Join (in same/different tab):**
   - Open new tab to `http://localhost:3000/join-session/AB3XY7` (use actual code)
   - OR navigate to `/join-session` and enter code manually
   - Enter your name: "Test Participant"
   - Click "Join Session"
   - Check browser console for WebRTC logs

3. **Verification:**
   - Host should see participant status change from "🔴 Waiting..." to "🟢 Connected"
   - Host's main video should be visible to participant
   - Participant's video should appear in participant tile on host side

### Test 2: Multiple Browsers/Machines
**Setup:**
- Host and participant on different machines on same network
- Use your local machine's IP (e.g., 192.168.x.x) instead of localhost

**Steps:**
1. Host starts session on http://<HOST_IP>:3000
2. Participant joins on different machine using http://<HOST_IP>:3000/join-session/CODE
3. Both should see each other's video feeds

### Test 3: Control Buttons
**Host Controls:**
- **Mute**: Toggles audio (🔊/🔇 indicator shows state)
- **Camera Off**: Toggles video (shows "Camera Off" overlay)
- **Share Screen**: Captures screen (for future enhancement)
- **End Session**: Closes all peer connections and returns to form

**Participant Controls:**
- Same as host for camera and microphone
- **Leave Session**: Exits and returns to join form

## Known Limitations & Notes

### Current Limitations:
1. **In-Memory Signaling**: Uses browser memory for offer/answer exchange
   - Won't work across page refreshes
   - Only works on same app instance
   
2. **Polling-Based**: Uses 500-2000ms polling intervals
   - Not ideal for production (would use WebSocket in real app)
   - May have slight delays in video connection

3. **Mock Session Validation**: 
   - Valid codes: `AB3XY7`, `XY9KL2`, `MN5QR8` (for testing)
   - Change in WebRTCSignalingService.js line ~71 for custom codes

4. **STUN Servers Only**:
   - Uses Google's STUN servers (stun.l.google.com)
   - P2P works on same network; may need TURN server for internet across different networks

5. **Browser Requirements**:
   - Chrome, Firefox, Edge, Safari (version 11+)
   - HTTPS required for production (localhost works for dev)
   - Camera/mic permissions required

## Troubleshooting

### Issue: Camera permission denied
**Solution:**
- Check browser camera permissions in settings
- Allow access when prompted
- Check if https://localhost:3000 (or your URL) is trusted

### Issue: No video appearing
**Checks:**
1. Check browser console for errors (F12 → Console tab)
2. Verify browser shows "Allow camera access" prompt
3. Check if `<video>` element has `autoPlay` attribute
4. Verify camera is not in use by another app

### Issue: Participant can't see host video
**Checks:**
1. Verify host is still in video session
2. Check console for "Received host stream" message
3. Look for RTCPeerConnection errors in console
4. Try joining again

### Issue: "Invalid session code" error
**Checks:**
1. Verify code matches exactly (case-sensitive in some parts)
2. Host must still be in active session
3. Try refreshing page and re-joining
4. Check browser console for session code validation logic

## Browser Developer Tools Tips

### Check WebRTC Connection Stats:
1. Open Chrome DevTools (F12)
2. Go to **Chrome > More tools > WebRTC internals**
3. Find your session code
4. Check ICE candidate pairs, connection state, etc.

### Monitor Console Logs:
Look for messages like:
- `"Offer created for participant..."` - Host created offer
- `"Answer sent to host"` - Participant received offer and sent answer
- `"Received host stream"` - Participant got host's video
- `"Received stream from participant..."` - Host got participant's video

### Network Tab:
- Check for STUN server connections (stun.l.google.com)
- Should see outgoing packets to Google's STUN servers

## Performance Optimization Notes

### For Production:
1. Replace polling with WebSocket signaling
2. Add TURN server for NAT traversal
3. Implement SFU (Selective Forwarding Unit) for 3+ participants
4. Add error recovery and reconnection logic
5. Implement proper session persistence (database)

### Current Code Locations:
- **Signaling Service**: `frontend/src/services/WebRTCSignalingService.js`
- **Host Component**: `frontend/src/components/trackExerciseNew.js` (createOfferForParticipant)
- **Participant Component**: `frontend/src/components/JoinSession.js` (handleJoinSession)
- **Polling Interval**: 500ms for participant answer poll, 1000ms for offer creation

## Related Files
- `WebRTCSignalingService.js` - Core signaling and peer connection management
- `trackExerciseNew.js` - Host video interface
- `JoinSession.js` - Participant join interface
- `trackExerciseNew.css` - Video layout styling
- `JoinSession.css` - Join interface styling
- `App.js` - Routing configuration for /join-session routes

## Next Steps for Enhancement
1. Add backend WebSocket for real-time signaling
2. Implement TURN servers for NAT traversal
3. Add video/audio quality settings
4. Implement screen sharing
5. Add recording capability
6. Implement SFU for larger groups
