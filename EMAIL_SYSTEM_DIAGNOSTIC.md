# 📋 Email System Diagnostic Report

## System Status Overview

### ✅ What's Configured

| Component | Status | Details |
|-----------|--------|---------|
| Email Library (nodemailer) | ✅ Installed | Version 6.9.7 in package.json |
| Backend Routes | ✅ Created | `/video/test-email-config`, `/video/test-email-send`, `/video/send-invitations` |
| Frontend Integration | ✅ Complete | `sendVideoInvitations()` function in api.js |
| Configuration File | ✅ Created | `.env` file in activity-tracking/ |
| Documentation | ✅ Complete | Multiple guides for setup and troubleshooting |

### ⏳ What Needs Your Input

| Item | Status | Required Action |
|------|--------|-------------------|
| Gmail App Password | ⏳ Pending | Generate from https://myaccount.google.com/apppasswords |
| EMAIL_PASS in .env | ⏳ Pending | Add the 16-character app password |
| Backend Restart | ⏳ Pending | Stop and start backend after .env update |
| Test Email | ⏳ Pending | Use `/video/test-email-send` endpoint |

---

## How Email System Works

### When User Clicks "Start Video Session"

```
1. Frontend captures:
   - Session Code (auto-generated)
   - Video Title (user enters)
   - Invited Emails (user enters)

2. Frontend calls:
   POST /video/send-invitations
   with: { sessionCode, videoTitle, emails: [...] }

3. Backend processes:
   - Checks if EMAIL_USER & EMAIL_PASS configured
   - Creates nodemailer transporter
   - Loops through each email
   - Sends personalized invitation email
   - Logs success/failure for each

4. Response to Frontend:
   {
     success: true/false,
     message: "X sent, Y failed",
     failedEmails: [...]
   }

5. Frontend shows:
   ✅ "Invitations sent to X users"
   or
   ⚠️ "Sent to X, failed for Y"
```

---

## Technical Architecture

### Files Involved

```
activity-tracking/
├── .env                          ← Configuration (create by user)
├── package.json                  ← Has nodemailer dependency
├── server.js                     ← Imports video routes
└── routes/
    └── video.js                  ← Email logic (ready to use)

frontend/
└── src/
    ├── api.js                    ← sendVideoInvitations() function
    └── components/
        └── trackExerciseNew.js   ← Calls API when user clicks button
```

### Request Flow

```
User Interface
    ↓
trackExerciseNew.js (onClick handler)
    ↓
sendVideoInvitations() in api.js
    ↓
POST http://localhost:5300/video/send-invitations
    ↓
activity-tracking/routes/video.js
    ↓
nodemailer transporter
    ↓
Gmail SMTP Server
    ↓
Recipient Email Inbox
```

---

## Configuration Requirements

### What You Need

1. **Gmail Account**
   - Already exists: supriyaupadhyay10@gmail.com

2. **2-Step Verification Enabled**
   - Check at: https://myaccount.google.com/security
   - If not enabled, enable it first

3. **App Password Generated**
   - Get from: https://myaccount.google.com/apppasswords
   - Must be 16 characters
   - NOT your regular Gmail password

4. **Update .env File**
   - Location: `activity-tracking/.env`
   - Add EMAIL_PASS with the 16-char password

5. **Restart Backend**
   - Stop current backend (Ctrl+C)
   - Run `npm start` again

---

## Verification Steps

### Step 1: Check Configuration Load
```bash
# Watch backend logs when starting
npm start  # in activity-tracking folder

# Look for this:
🔧 Email Configuration:
   SERVICE: gmail
   USER: ✅ Configured
   PASS: ✅ Configured
✅ Email transporter initialized
```

### Step 2: Verify Config Via API
```bash
curl http://localhost:5300/video/test-email-config

# Should return:
{
  "success": true,
  "message": "✅ Email configuration looks good"
}
```

### Step 3: Test Email Sending
```bash
curl -X POST http://localhost:5300/video/test-email-send \
  -H "Content-Type: application/json" \
  -d '{"testEmail":"test@gmail.com"}'

# Should return:
{
  "success": true,
  "message": "✅ Test email sent successfully!",
  "details": { "messageId": "..." }
}

# Check email inbox - email should arrive
```

### Step 4: Test in Application
1. Open app at http://localhost:3000
2. Go to "Track Exercise"
3. Click "Go Live"
4. Enter title and invited emails
5. Click "Start Video Session"
6. Check logs for: `✅ Sent to email@...`
7. Check recipient inbox

---

## Diagnostic Endpoints Available

After configuration, you can use these endpoints:

### 1. Health Check
```
GET /video/test
Response: Lists all available endpoints
```

### 2. Configuration Check
```
GET /video/test-email-config
Response: Shows if EMAIL_USER and EMAIL_PASS are configured
```

### 3. Test Email Send
```
POST /video/test-email-send
Body: { "testEmail": "recipient@example.com" }
Response: Details of email that was sent (or error details)
```

### 4. Send Actual Invitations
```
POST /video/send-invitations
Body: {
  "sessionCode": "ABC123",
  "videoTitle": "Class 1",
  "emails": ["user1@example.com", "user2@example.com"]
}
Response: Success/failure for each recipient
```

---

## Error Codes & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `EAUTH` | Invalid credentials | Check EMAIL_PASS is correct app password |
| `ECONNREFUSED` | Can't reach Gmail | Check internet, restart backend |
| `ETIMEDOUT` | Gmail too slow | Wait and try again |
| `Email not configured` | .env missing EMAIL_PASS | Add password to .env and restart |
| `Invalid login` | Wrong password | Use 16-char app password, not regular password |

---

## Backend Logs You'll See

### When Email Sends Successfully
```
📧 Sending video invitations:
   Session: Test Session
   Code: ABC123
   Recipients: test@gmail.com
   Configured: ✅ Yes
   Sending to: test@gmail.com...
   ✅ Sent to test@gmail.com (ID: <001...>)
📊 Results: 1 sent, 0 failed
```

### When Email Fails
```
📧 Sending video invitations:
   Session: Test Session
   Code: ABC123
   Recipients: test@gmail.com
   Configured: ✅ Yes
   Sending to: test@gmail.com...
   ❌ Failed to send to test@gmail.com: Invalid login
   Error code: EAUTH
📊 Results: 0 sent, 1 failed
```

---

## Common Issues & Fixes

### Issue: "Email not configured" error
```
Problem: EMAIL_USER or EMAIL_PASS not set
Solution: 
1. Edit activity-tracking/.env
2. Add EMAIL_PASS=your-app-password
3. Restart backend
4. Test again
```

### Issue: Test sends work, but app invitations don't
```
Problem: Invitations not being called or wrong email format
Solution:
1. Check backend logs for specific error
2. Verify email addresses are valid
3. Check invitedUsers array is not empty
4. Test with single email first
```

### Issue: Email arrives but without proper formatting
```
Problem: Email template rendering issue
Solution:
1. Check backend logs for any HTML errors
2. Verify email provider supports HTML
3. Try plain text email (if applicable)
```

### Issue: Email takes 5+ minutes to arrive
```
Problem: Gmail rate limiting or SMTP queue
Solution:
1. This is normal for bulk emails
2. Check test email arrives in <30 seconds
3. For production, consider SendGrid or Amazon SES
```

---

## Production Deployment Checklist

- [ ] Generate Gmail app password (as described)
- [ ] Create `.env` file with all required fields
- [ ] Test locally with `/video/test-email-send`
- [ ] Test invitations in app
- [ ] Verify emails arrive to multiple recipients
- [ ] Check email formatting looks good
- [ ] Update FRONTEND_URL to production domain
- [ ] Set EMAIL_PASS to secure value (environment variable)
- [ ] Consider using SendGrid for better reliability
- [ ] Set up monitoring for failed emails
- [ ] Document email configuration for team

---

## Files Reference

| File | Purpose | Status |
|------|---------|--------|
| `activity-tracking/.env` | Configuration | Created (needs password) |
| `activity-tracking/.env.example` | Template | Ready |
| `activity-tracking/routes/video.js` | Backend logic | Ready |
| `activity-tracking/package.json` | Dependencies | Ready (has nodemailer) |
| `activity-tracking/server.js` | Server setup | Ready (routes registered) |
| `frontend/src/api.js` | API wrapper | Ready |
| `frontend/src/components/trackExerciseNew.js` | UI component | Ready |
| `EMAIL_QUICK_SETUP.md` | Quick guide | Ready |
| `EMAIL_TROUBLESHOOTING.md` | Detailed help | Ready |
| `EMAIL_SYSTEM_DIAGNOSTIC.md` | This file | Ready |

---

## Ready to Setup?

### Quick Checklist:
1. Open https://myaccount.google.com/apppasswords
2. Generate 16-character app password
3. Edit `activity-tracking/.env`
4. Add EMAIL_PASS with that password
5. Restart backend (`npm start`)
6. Test with `/video/test-email-send` endpoint
7. Try in app

**Expected time: 5-10 minutes**

---

## Need Help?

- **Quick Setup:** See `EMAIL_QUICK_SETUP.md`
- **Detailed Help:** See `EMAIL_TROUBLESHOOTING.md`
- **Code Details:** See `FIXES_APPLIED.md`
- **Logs:** Check backend terminal output

**The system is ready - you just need to add your app password!** 🚀
