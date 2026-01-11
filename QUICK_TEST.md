# 🎬 30-Second Test - Get It Working Right Now

## Step-by-Step Instructions

### Prerequisites
- App running on `http://localhost:3000`
- Two browser tabs (or windows)
- Webcam working

---

## TEST 1: Same Computer (Two Tabs)

### Host Tab (Tab 1)

1. **Navigate to Track Exercise page**
   - Click on "Track New Exercise" tab if not there

2. **Click "Go Live" link**
   - Located next to "Track Your Activity" title
   - A modal popup appears

3. **Fill in the form**
   ```
   Video Class Title: Test Class
   Participant Email: test@example.com
   ```

4. **Add participant**
   - Click "Add User" button
   - Email appears in list

5. **Start session**
   - Click "Start Video Session"
   - Look for the **6-character code** (e.g., AB3XY7)
   - Your camera should show in main video feed

6. **Copy the code**
   - Note it down or remember it
   - Example: `AB3XY7`

---

### Participant Tab (Tab 2)

1. **Open new browser tab**
   - In address bar, type:
   ```
   http://localhost:3000/join-session/AB3XY7
   ```
   - (Replace AB3XY7 with your actual code)

2. **Enter your name**
   - Name field: `Test User`

3. **Allow camera access**
   - Browser will ask for camera permission
   - Click "Allow"
   - You should see your camera preview

4. **Click "Join Session"**
   - Button becomes active
   - Wait 2-4 seconds for connection

---

## VERIFY SUCCESS ✅

### Host Tab (Tab 1)
- [ ] See your own video (main feed)
- [ ] See "Test User" tile appear in grid
- [ ] See status change to "🟢 Connected"

### Participant Tab (Tab 2)
- [ ] See "Test Class" title
- [ ] See host's video (main feed)
- [ ] See "🟢 Live" indicator

### Both Tabs
- [ ] Video is YOUR actual camera (not placeholder)
- [ ] Can see each other (peer-to-peer connection)

**If all checkmarks = SUCCESS! ✅**

---

## Troubleshooting (If Something's Wrong)

### Issue: "No camera video showing"

**Solution 1: Allow permissions**
- Chrome: Top-left, click camera icon → allow
- Firefox: Check top bar for permission prompt
- Safari: Settings → Websites → Camera → Allow

**Solution 2: Check camera is not in use**
- Close other video apps (Zoom, Teams, etc.)
- Unblock camera in Windows settings

**Solution 3: Verify browser compatibility**
- Works: Chrome, Firefox, Safari 11+, Edge
- Doesn't work: Internet Explorer

---

### Issue: "Code shows but no connection"

**Check:**
1. Code on Host matches code in Participant URL exactly
2. Both tabs are running
3. Wait full 4 seconds after clicking Join
4. Check browser console (F12 → Console) for errors

**Try:**
1. Refresh Participant tab
2. Click "Join Session" again
3. If still fails, restart the video session on host

---

### Issue: "Participant tab shows 'Invalid session code'"

**Solution:**
1. Make sure code is exactly correct (case sensitive)
2. Host must still be in active video session
3. Try codes: `AB3XY7`, `XY9KL2`, `MN5QR8` (for testing)

---

### Issue: "Takes 5+ seconds to connect"

**This is normal!** 
- App uses polling (not WebSocket)
- Connection time: 2-4 seconds expected
- Production will be faster with WebSocket

---

## What's Actually Happening

```
Host Tab                          Participant Tab
     │                                   │
     │  1. Starts camera                 │
     │  2. Creates session               │
     │     (code: AB3XY7)                │
     │                          User enters code
     │◄─────────────────────────────────│
     │         Session Code: AB3XY7      │
     │                          User clicks Join
     │  3. Detects participant  ────────►│
     │  4. Creates peer conn            │
     │  5. Creates WebRTC offer          │
     │  6. Sends via signaling ─────────►│
     │                          7. Receives offer
     │                          8. Creates answer
     │◄─────────────────────────│
     │         WebRTC Answer    │
     │                          9. Sets up stream
     │  10. Sets up stream              │
     │                                   │
     │◄──────WebRTC Connection ──────►│
     │   (Peer-to-Peer via P2P)         │
     │                                   │
     │  ✓ Video flows P2P              │
     │  ✓ See each other              ✓
```

---

## Advanced Testing

### Test 2: Different Computers (Same Network)

**Setup:**
1. Host computer: `http://192.168.x.x:3000` (your IP)
2. Guest computer: `http://192.168.x.x:3000/join-session/CODE`

**Result:** Should work just like same computer!

### Test 3: Control Buttons

**Host Controls:**
- **Mute**: Click to toggle audio (indicator changes 🔊/🔇)
- **Camera Off**: Click to toggle video (shows "Camera Off")
- **Share Screen**: For future enhancement
- **End Session**: Closes session

**Participant Controls:**
- Same as host controls
- **Leave Session**: Returns to join form

---

## Browser DevTools (For Advanced Users)

### Check WebRTC Stats:
1. Chrome: `chrome://webrtc-internals/` 
2. Look for your session code
3. View ICE candidates, connection state, bitrate

### Console Logs:
1. Open DevTools (F12)
2. Go to Console tab
3. Look for messages:
   - `"Offer created for participant"` ✓
   - `"Received host stream"` ✓
   - Errors will show here

---

## Summary Table

| Component | Expected | How to Verify |
|-----------|----------|---------------|
| Host Camera | Shows on main feed | Look at Tab 1 main video |
| Host Code | 6 characters (e.g., AB3XY7) | See in Host video header |
| Participant Camera | Shows in grid tile | Look at Tab 1 grid |
| Participant Video | Shows on main feed | Look at Tab 2 main video |
| Host Status | 🟢 Connected | See on Tab 2 |
| Participant Status | 🟢 Connected | See on Tab 1 |
| Connection | Establishes in 2-4 sec | Wait and watch for status |

---

## Success Criteria ✅

Your implementation is working if:

```
✅ Can see your own camera video as host
✅ Can see participant camera video as host
✅ Can see host camera video as participant
✅ Connection status shows "Connected"
✅ Takes 2-4 seconds to establish
✅ No errors in browser console
✅ Both video feeds are smooth
✅ Works in 2 different browser tabs
✅ Works on 2 different computers (same network)
✅ Controls (Mute, Camera) work on both sides
```

All 10 = **COMPLETE SUCCESS!** 🎉

---

## Next Steps

1. **Just worked?** → Great! 
   - Read: `WEBRTC_TESTING_GUIDE.md` for more tests
   - Read: `WEBRTC_IMPLEMENTATION.md` for technical details

2. **Needs work?** → Check troubleshooting above
   - Browse: Browser console for errors
   - Try: Different browser (Chrome if using Firefox, etc.)
   - Restart: Browser or computer

3. **Want to deploy?** → Check:
   - `WEBRTC_IMPLEMENTATION.md` → Production section
   - Enable HTTPS first
   - Add backend WebSocket
   - Configure TURN server

---

**Estimated Time to First Video: 30 seconds** ⏱️

**Good luck! You've got real peer-to-peer video working!** 🎥✨
