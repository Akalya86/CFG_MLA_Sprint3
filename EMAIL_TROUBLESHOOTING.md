# 📧 Email Invitation Troubleshooting Guide

## Email Not Being Received? Use This Guide

---

## Quick Diagnosis (2 minutes)

### Step 1: Check Backend Logs
Start the backend and look for this message:

```
✅ Email transporter initialized
```

**If you see it**: Good! Email is configured  
**If you don't see it**: Email not configured or error during init

---

### Step 2: Test Email Configuration

**Open your browser and visit:**
```
http://localhost:5300/video/test-email-config
```

**Expected response:**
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

**If you see errors** about Email_USER or EMAIL_PASS not configured:
- You haven't created the `.env` file yet
- Jump to section "Email Not Configured" below

---

### Step 3: Send Test Email

**Make a POST request to:**
```
http://localhost:5300/video/test-email-send
```

**With body:**
```json
{
  "testEmail": "your-test-email@example.com"
}
```

**Using curl:**
```bash
curl -X POST http://localhost:5300/video/test-email-send \
  -H "Content-Type: application/json" \
  -d '{"testEmail":"test@example.com"}'
```

**Using Postman:**
1. Method: POST
2. URL: `http://localhost:5300/video/test-email-send`
3. Body (JSON): `{"testEmail":"your-email@example.com"}`
4. Send

---

## Troubleshooting by Error Message

### ❌ "Email not configured"

**Problem**: EMAIL_USER and EMAIL_PASS not set

**Solution**:
1. Create `activity-tracking/.env` file
2. Add:
   ```
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-char-app-password
   FRONTEND_URL=http://localhost:3000
   ```
3. Restart backend: `npm start`

---

### ❌ "Invalid login" or "EAUTH"

**Problem**: Wrong email credentials

**Check**:
1. EMAIL_USER correct? (should be your full email)
2. EMAIL_PASS is 16 characters? (use app password, not regular password)
3. For Gmail: Did you generate app password from https://myaccount.google.com/apppasswords?

**Solution**:
1. Re-generate app password from Google
2. Update `.env` file
3. Restart backend
4. Test again

---

### ❌ "Connection error" or "ECONNREFUSED"

**Problem**: Can't reach email server

**Check**:
1. Internet connection working?
2. Firewall blocking Gmail? (unlikely)
3. Using correct service? (should be 'gmail')

**Solution**:
1. Check internet connection
2. Verify `.env` EMAIL_SERVICE=gmail
3. Restart backend
4. Try again

---

### ❌ "Connection timeout" or "ETIMEDOUT"

**Problem**: Email server too slow or unreachable

**Solution**:
1. Wait a minute
2. Try again
3. Check if Gmail is having issues
4. Try a different email provider

---

### ❌ "Less secure app" or "2FA required"

**Problem**: Gmail account security settings

**Solution**:
1. Go to: https://myaccount.google.com/apppasswords
2. Generate 16-char app password (NOT regular password)
3. Update `.env` with this password
4. Restart backend
5. Test again

---

## Setup Verification Checklist

### Gmail Configuration

- [ ] Gmail account created and accessible
- [ ] 2-Step Verification enabled: https://myaccount.google.com/security
- [ ] App Password generated: https://myaccount.google.com/apppasswords
- [ ] 16-character password copied (no spaces)
- [ ] `.env` file created in `activity-tracking/` folder
- [ ] `.env` contains:
  ```
  EMAIL_SERVICE=gmail
  EMAIL_USER=your-email@gmail.com
  EMAIL_PASS=xxxx-xxxx-xxxx-xxxx
  FRONTEND_URL=http://localhost:3000
  ```
- [ ] No extra spaces in `.env`
- [ ] Backend restarted after `.env` changes
- [ ] Test endpoint shows "configuration looks good"
- [ ] Test email sends successfully
- [ ] Email arrives in test inbox

---

## Step-by-Step Email Testing

### Test 1: Verify Configuration Loaded

```bash
# Check backend logs when it starts
docker logs activity-tracking
# or
npm start  # in activity-tracking folder
```

**Look for:**
```
🔧 Email Configuration:
   SERVICE: gmail (or your service)
   USER: ✅ Configured
   PASS: ✅ Configured
   FRONTEND_URL: http://localhost:3000
✅ Email transporter initialized
```

---

### Test 2: Test Configuration Endpoint

```bash
curl http://localhost:5300/video/test-email-config
```

**Should return:**
```json
{
  "success": true,
  "message": "✅ Email configuration looks good"
}
```

---

### Test 3: Test Email Send

```bash
curl -X POST http://localhost:5300/video/test-email-send \
  -H "Content-Type: application/json" \
  -d '{"testEmail":"test123@gmail.com"}'
```

**Success response:**
```json
{
  "success": true,
  "message": "✅ Test email sent successfully!",
  "details": {
    "to": "test123@gmail.com",
    "from": "your-email@gmail.com",
    "messageId": "..."
  }
}
```

**Check your email** - should arrive in seconds

---

### Test 4: Test in App

1. Go to Track Exercise page
2. Click "Go Live"
3. Enter title: "Test Session"
4. Add email: "test123@gmail.com"
5. Click "Start Video Session"
6. Check backend logs
7. Check email inbox

**You should see in logs:**
```
📧 Sending video invitations:
   Session: Test Session
   Code: AB3XY7
   Recipients: test123@gmail.com
   Configured: ✅ Yes
   Sending to: test123@gmail.com...
   ✅ Sent to test123@gmail.com (ID: ...)
📊 Results: 1 sent, 0 failed
```

---

## Email Debugging Checklist

### Logs Show Success But No Email?

- [ ] Check spam folder (Gmail might flag first email)
- [ ] Check all email folders (not just inbox)
- [ ] Wait 30 seconds (might be slow)
- [ ] Check if email is actually being sent (test endpoint)
- [ ] Verify recipient email is correct (no typos)
- [ ] Try a different email address
- [ ] Check if email provider blocking (unlikely)

### Logs Show Error?

- [ ] Take note of error message
- [ ] Match with "Troubleshooting by Error Message" section above
- [ ] Follow the specific solution
- [ ] Test configuration endpoint
- [ ] Test email send endpoint
- [ ] Try again

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| No email received | Check spam folder, wait longer |
| "Invalid login" error | Use 16-char app password, not regular password |
| "Email not configured" | Create .env file, set EMAIL_USER and EMAIL_PASS |
| Email takes long time | Gmail might be slow, try again |
| Wrong email in invitation | Check that email is spelled correctly |
| Email has no join link | Check frontend URL in .env |

---

## Getting Help

### If Test Email Works But Invitation Doesn't

1. Check backend logs for error messages
2. Look at the error code (match in troubleshooting above)
3. Check if endpoint `/video/send-invitations` is being called
4. Check if emails array is correct format
5. Try test endpoint with same email

### If Test Email Fails

1. Take note of exact error message
2. Follow solution for that error in section above
3. Fix the issue
4. Restart backend
5. Test again

### If Still Not Working

**Collect this information:**
1. Error message from test endpoint
2. Backend logs (docker logs or npm start output)
3. Check that `.env` file exists with correct values
4. Verify EMAIL_USER and EMAIL_PASS are correct
5. Try with different email address
6. Try different email provider (Outlook, etc.)

---

## Advanced: Using Different Email Providers

### Outlook Email

1. Create account at outlook.com
2. Add to `.env`:
   ```
   EMAIL_SERVICE=outlook
   EMAIL_USER=your-email@outlook.com
   EMAIL_PASS=your-password
   ```
3. Restart backend
4. Test

### SendGrid (Production)

1. Create account at sendgrid.com
2. Get API key
3. Add to `.env`:
   ```
   SENDGRID_API_KEY=your-api-key
   EMAIL_SERVICE=sendgrid
   EMAIL_USER=your-sendgrid-sender-email
   ```
4. Restart backend
5. Test

---

## Logs Reference

### Startup Logs
```
🔧 Email Configuration:     ← Configuration check
   SERVICE: gmail           ← Email service
   USER: ✅ Configured      ← Email configured?
   PASS: ✅ Configured      ← Password configured?
   FRONTEND_URL: ...        ← URL for join links
✅ Email transporter initialized  ← Success!
```

### Test Email Logs
```
📧 Testing email send to: test@gmail.com
   From: your-email@gmail.com
   Service: gmail
✅ Test email sent successfully!
   Message ID: ...
   Response: ...
```

### Invitation Logs
```
📧 Sending video invitations:
   Session: Test Session
   Code: AB3XY7
   Recipients: test@gmail.com
   Configured: ✅ Yes
   Sending to: test@gmail.com...
   ✅ Sent to test@gmail.com (ID: ...)
📊 Results: 1 sent, 0 failed
```

---

## Quick Reference

**Endpoints for testing:**
- `GET /video/test` - Check routes working
- `GET /video/test-email-config` - Check email configuration
- `POST /video/test-email-send` - Send test email
- `POST /video/send-invitations` - Send session invitations

**Common commands:**
```bash
# Start backend
cd activity-tracking
npm start

# Test configuration
curl http://localhost:5300/video/test-email-config

# Send test email
curl -X POST http://localhost:5300/video/test-email-send \
  -H "Content-Type: application/json" \
  -d '{"testEmail":"test@example.com"}'

# Check Docker logs
docker logs activity-tracking
```

---

## Success Indicators

✅ **Configuration good**: Test endpoint returns success  
✅ **Email working**: Test email arrives in inbox  
✅ **Invitations working**: Emails arrive when starting session  
✅ **Logs clean**: No error messages  

---

**Still having issues? Try the steps in order and check logs at each step!** 📊
