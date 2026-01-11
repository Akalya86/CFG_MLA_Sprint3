# 📧 Video Invitation Email Setup Guide

## Overview

The Go Live video feature now sends actual email invitations to participants. This guide will help you set it up.

## Quick Setup (5 minutes)

### For Gmail Users

1. **Create/Use Gmail Account**
   - Use your existing Gmail account or create a new one

2. **Enable 2-Factor Authentication**
   - Go to: https://myaccount.google.com/security
   - Enable 2-Step Verification

3. **Generate App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select: Mail → Windows Computer (or your app type)
   - Google will generate a 16-character password
   - Copy this password

4. **Configure Environment Variables**
   
   In `activity-tracking/.env`, add:
   ```
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-char-app-password
   FRONTEND_URL=http://localhost:3000
   ```

5. **Install Dependencies**
   ```bash
   cd activity-tracking
   npm install
   ```

6. **Restart the Backend**
   ```bash
   npm start
   # or with Docker
   docker compose up --build -d
   ```

7. **Test**
   - Go to Track Exercise page
   - Click "Go Live"
   - Add a test email: `test@example.com`
   - Click "Start Video Session"
   - Check the browser console for success message ✅

---

## Detailed Setup by Email Provider

### Gmail (Recommended for Testing)

**Pros:**
- Free
- Reliable
- Works well with nodemailer
- Good for testing

**Steps:**
1. Go to https://myaccount.google.com/apppasswords
2. Select Mail and Windows Computer
3. Copy the 16-character password
4. Add to `.env`:
   ```
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=xxxx-xxxx-xxxx-xxxx
   ```

**Troubleshooting:**
- If "App Passwords" option doesn't appear, enable 2-Step Verification first
- Don't use your regular Gmail password
- Copy the entire 16-character password (no spaces)

### Outlook / Microsoft 365

**Steps:**
1. Use your Outlook email address
2. Use your Outlook password or generate an App Password
3. Add to `.env`:
   ```
   EMAIL_SERVICE=outlook
   EMAIL_USER=your-email@outlook.com
   EMAIL_PASS=your-password
   ```

### SendGrid (For Production)

**Steps:**
1. Create account at https://sendgrid.com
2. Get API key from settings
3. Use SMTP configuration:
   ```
   EMAIL_SERVICE=sendgrid
   SENDGRID_API_KEY=your-sendgrid-api-key
   ```

### Custom SMTP Server

If you have your own mail server:

```
EMAIL_HOST=mail.your-domain.com
EMAIL_PORT=587
EMAIL_USER=your-email@your-domain.com
EMAIL_PASS=your-password
```

---

## Testing Email Invitations

### Test 1: Console Feedback

After clicking "Start Video Session":
- Check browser console (F12)
- Should see: `✅ Invitations sent successfully`
- Or: `⚠️ Email sending failed` (if email not configured)

### Test 2: Send to Real Email

1. Add a real email address in the Go Live modal
2. Click "Start Video Session"
3. Check that email's inbox
4. Should receive invitation with:
   - Session title
   - Session code
   - Join link
   - Timestamp

### Test 3: Backend Logs

Check Docker logs or terminal output:
```bash
docker logs activity-tracking
# or if running locally
npm start
```

You should see:
```
📧 Sending video invitations:
   Session: Your Class Title
   Code: AB3XY7
   Recipients: user@example.com
✅ Invitation sent to: user@example.com
```

---

## Troubleshooting

### Issue: "Invitations could not be sent" message

**Cause 1: Email not configured**
- Solution: Add EMAIL_USER and EMAIL_PASS to `.env`
- Restart backend

**Cause 2: Wrong app password**
- Solution: Generate new 16-char app password from Google
- Make sure you copied the entire password (no spaces)

**Cause 3: 2-Factor Authentication not enabled**
- Solution: Enable 2-Step Verification on your Gmail account first

### Issue: Email sent but recipient didn't get it

**Check:**
1. Spam folder (emails might go there initially)
2. Email address is correct (no typos)
3. Email provider allows it (some corporate emails block)

### Issue: "Error: Invalid login"

**Solutions:**
1. Verify EMAIL_USER is correct
2. Generate new app password
3. Check `.env` file has no extra spaces
4. Restart backend after `.env` changes

---

## Environment Variables Reference

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| EMAIL_SERVICE | Yes | Email provider | `gmail` |
| EMAIL_USER | Yes | Sender email | `user@gmail.com` |
| EMAIL_PASS | Yes | App password | `xxxx-xxxx-xxxx-xxxx` |
| FRONTEND_URL | No | App URL for links | `http://localhost:3000` |
| PORT | No | Backend port | `5300` |

---

## What Happens When User Gets Invited

### Email Content Includes:
✅ Session title (e.g., "Morning Yoga Class")
✅ Session code (e.g., "AB3XY7")
✅ Join button (direct link to join)
✅ Timestamp when invited
✅ Beautiful HTML format

### Invitation Link:
```
http://localhost:3000/join-session/AB3XY7
```

Recipient can:
1. Click the link (code auto-filled) OR
2. Go to app and enter code manually

---

## For Production Deployment

### Security Considerations:
1. Never commit `.env` file to git
2. Use environment variables on server
3. Use strong app passwords
4. Consider TURN server for video
5. Enable HTTPS (required for camera access)

### Recommended Setup:
- Use SendGrid or similar service
- Store API keys in secure environment variables
- Monitor email delivery rates
- Add logging for invitation tracking

### Docker Environment:
Set environment variables in `docker-compose.yml`:
```yaml
environment:
  - EMAIL_SERVICE=gmail
  - EMAIL_USER=${EMAIL_USER}
  - EMAIL_PASS=${EMAIL_PASS}
  - FRONTEND_URL=${FRONTEND_URL}
```

---

## Fallback Behavior

If email sending fails:
✅ Video session still starts
✅ Session code is generated
✅ User sees warning message
✅ Can still share code manually

This ensures video works even if email is not configured.

---

## API Endpoint Reference

### Send Invitations Endpoint
```
POST /video/send-invitations
Content-Type: application/json

{
  "sessionCode": "AB3XY7",
  "videoTitle": "Morning Yoga Class",
  "emails": ["user1@example.com", "user2@example.com"],
  "timestamp": "2024-01-08T10:30:00Z"
}

Response:
{
  "success": true,
  "message": "Invitations processed for 2 user(s)",
  "data": {
    "sessionCode": "AB3XY7",
    "videoTitle": "Morning Yoga Class",
    "totalRecipients": 2,
    "successfulEmails": 2,
    "failedEmails": 0,
    "timestamp": "2024-01-08T10:30:00.000Z"
  }
}
```

---

## Support

**Email not sending?**
1. Check `.env` file has correct values
2. Check backend logs for errors
3. Verify email provider credentials
4. Try Gmail first (easiest to setup)

**Need to test without email?**
- System works fine without email configured
- Session code is displayed on screen
- Share code with users manually

**Want to change email provider later?**
- Just update `.env` file
- Restart backend
- No code changes needed

---

## Checklist

- [ ] Email provider account created
- [ ] App password generated
- [ ] `.env` file configured
- [ ] `nodemailer` installed (`npm install`)
- [ ] Backend restarted
- [ ] Email invitations tested
- [ ] Production URL configured (if applicable)

**Done!** Video invitations are now ready to use. ✅
