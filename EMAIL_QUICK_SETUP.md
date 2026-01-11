# 🚀 Email Configuration Quick Start Guide

## Status Check
✅ Email system is installed and ready  
⏳ You need to configure your email credentials

---

## What's Been Done

1. ✅ Email library (nodemailer) installed
2. ✅ Backend email endpoints created
3. ✅ Frontend integration complete
4. ✅ `.env` file template created
5. ⏳ **You need to add your Gmail app password**

---

## Step 1: Get Your Gmail App Password (2 minutes)

### Why not use your regular Gmail password?
Gmail requires a 16-character "App Password" for security. You can't use your regular password.

### Generate App Password:

1. **Go to your Google Account:**
   - https://myaccount.google.com/apppasswords
   - (or: Google Account > Security > App passwords)

2. **Check 2-Step Verification is enabled:**
   - If not enabled, you'll see a message to enable it first
   - Click "Enable 2-Step Verification" and follow Google's steps
   - Then come back to this page

3. **Select App & Device:**
   - App: Select "Mail"
   - Device: Select "Windows" (or your OS)

4. **Generate Password:**
   - Google will show a 16-character password like: `abcd efgh ijkl mnop`
   - Copy this password (ignore the spaces)

5. **Copy the code:**
   - Should look like: `abcdefghijklmnop` (no spaces)

---

## Step 2: Add Password to Configuration (1 minute)

### Edit the `.env` file:

**File location:** `activity-tracking/.env`

**Current content:**
```
EMAIL_SERVICE=gmail
EMAIL_USER=supriyaupadhyay10@gmail.com
EMAIL_PASS=
```

**Add your app password:**
```
EMAIL_SERVICE=gmail
EMAIL_USER=supriyaupadhyay10@gmail.com
EMAIL_PASS=abcdefghijklmnop
```

⚠️ **Important:**
- Use EXACTLY the 16 characters from Google (no spaces)
- Do NOT use your regular Gmail password
- Do NOT share this password with anyone
- Do NOT commit this file to git (check .gitignore)

---

## Step 3: Restart Backend (1 minute)

### Stop the backend:
```bash
# If using npm
Ctrl + C  (in the terminal)

# If using Docker
docker stop activity-tracking
```

### Start backend again:
```bash
# Navigate to activity-tracking folder
cd activity-tracking

# For npm
npm start

# For Docker
docker-compose up activity-tracking
```

### Check startup logs for:
```
🔧 Email Configuration:
   SERVICE: gmail
   USER: ✅ Configured
   PASS: ✅ Configured
   FRONTEND_URL: http://localhost:3000
✅ Email transporter initialized
```

✅ If you see all ✅ marks, everything is configured!

---

## Step 4: Test Email (2 minutes)

### Option A: Using Browser

1. **Open your browser and go to:**
   ```
   http://localhost:5300/video/test-email-config
   ```

2. **You should see:**
   ```json
   {
     "success": true,
     "message": "✅ Email configuration looks good",
     "config": {
       "emailService": "gmail",
       "emailUserConfigured": true,
       "emailPassConfigured": true,
       "transporterReady": true
     }
   }
   ```

3. **If you see errors**, go back to Step 2 and check the password

---

### Option B: Send Test Email

**Using Postman or curl:**

```bash
curl -X POST http://localhost:5300/video/test-email-send \
  -H "Content-Type: application/json" \
  -d '{"testEmail":"your-test-email@gmail.com"}'
```

**Or in Postman:**
- Method: POST
- URL: `http://localhost:5300/video/test-email-send`
- Body (raw JSON):
  ```json
  {
    "testEmail": "your-test-email@gmail.com"
  }
  ```

**Expected response:**
```json
{
  "success": true,
  "message": "✅ Test email sent successfully!",
  "details": {
    "to": "your-test-email@gmail.com",
    "from": "supriyaupadhyay10@gmail.com",
    "messageId": "..."
  }
}
```

**Check your email** - should arrive in seconds!

---

## Step 5: Test in App (2 minutes)

1. **Open the app in browser:**
   - http://localhost:3000

2. **Go to "Track Exercise" or "Go Live" section**

3. **Click "Start Video Session"**

4. **Enter:**
   - Class/Session Title: "Test Session"
   - Invite someone: Enter an email address

5. **Click "Start Video Session"**

6. **Check:**
   - Backend logs show: `✅ Sent to email@...`
   - Email arrives in recipient's inbox
   - Check spam folder if not in inbox

---

## Troubleshooting

### ❌ "Email not configured"
- Make sure `.env` file has EMAIL_USER and EMAIL_PASS
- Check that values are not blank
- Restart backend

### ❌ "Invalid login" error
- Check that EMAIL_PASS is the 16-char app password (not regular password)
- Make sure 2-Step Verification is enabled on your Google account
- Re-generate app password and try again

### ❌ "No email received"
- Check spam folder
- Wait 30 seconds
- Verify email address is spelled correctly
- Try sending to a different email address

### ❌ Test email sends but invitations don't
- Check that invitedUsers list is not empty
- Look at backend logs for error messages
- Try with just one email first

---

## Success Checklist

- [ ] Google 2-Step Verification enabled
- [ ] App password generated from myaccount.google.com/apppasswords
- [ ] `.env` file updated with:
  - EMAIL_SERVICE=gmail
  - EMAIL_USER=supriyaupadhyay10@gmail.com
  - EMAIL_PASS=your-16-char-password
- [ ] Backend restarted
- [ ] Startup logs show all ✅ marks
- [ ] Test config endpoint returns success
- [ ] Test email arrives in inbox
- [ ] Video session invitations work in app

---

## Files Reference

- **Configuration:** `activity-tracking/.env`
- **Backend routes:** `activity-tracking/routes/video.js`
- **Frontend API:** `frontend/src/api.js`
- **Troubleshooting:** `EMAIL_TROUBLESHOOTING.md`

---

## Need Help?

1. **Check logs:** Backend shows what's happening
2. **Use test endpoints:**
   - `/video/test-email-config` - Check configuration
   - `/video/test-email-send` - Send test email
3. **Read:** `EMAIL_TROUBLESHOOTING.md` for detailed debugging

---

## Production Setup (Optional)

Once working locally, for production:

1. Update `FRONTEND_URL` in `.env` to your domain
2. Consider using SendGrid or other service for reliability
3. Update `EMAIL_SERVICE` if needed
4. Re-test with `/video/test-email-send`

**For SendGrid:** See `EMAIL_TROUBLESHOOTING.md` section "Advanced: Using Different Email Providers"

---

**You're almost done! Just add the app password and restart.** 🎉
