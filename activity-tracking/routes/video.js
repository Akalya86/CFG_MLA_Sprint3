const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

// Configure email transporter (using environment variables or defaults)
// For development, we'll use console logging
// For production, configure with your email service (Gmail, SendGrid, etc.)

console.log('🔧 Email Configuration:');
console.log(`   SERVICE: ${process.env.EMAIL_SERVICE || 'gmail (default)'}`);
console.log(`   USER: ${process.env.EMAIL_USER ? '✅ Configured' : '❌ Not configured'}`);
console.log(`   PASS: ${process.env.EMAIL_PASS ? '✅ Configured' : '❌ Not configured'}`);
console.log(`   FRONTEND_URL: ${process.env.FRONTEND_URL || 'http://localhost:3000 (default)'}`);

let transporter;

// Initialize transporter with better error handling
try {
    transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
    console.log('✅ Email transporter initialized');
} catch (error) {
    console.error('❌ Error initializing email transporter:', error.message);
    // Create a dummy transporter that won't send but won't crash
    transporter = null;
}

/**
 * GET: Diagnostic endpoint to check email configuration
 */
router.get('/test-email-config', (req, res) => {
    const config = {
        emailService: process.env.EMAIL_SERVICE || 'gmail',
        emailUserConfigured: !!process.env.EMAIL_USER,
        emailPassConfigured: !!process.env.EMAIL_PASS,
        frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
        transporterReady: !!transporter,
    };

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return res.status(400).json({
            success: false,
            message: '❌ Email not configured. Please set EMAIL_USER and EMAIL_PASS in .env file.',
            config,
            instructions: [
                '1. For Gmail: Go to https://myaccount.google.com/apppasswords',
                '2. Generate 16-character app password',
                '3. Create/edit .env file with:',
                '   EMAIL_SERVICE=gmail',
                '   EMAIL_USER=your-email@gmail.com',
                '   EMAIL_PASS=16-char-app-password',
                '4. Restart the backend',
            ]
        });
    }

    res.json({
        success: true,
        message: '✅ Email configuration looks good',
        config
    });
});

/**
 * POST: Test email sending
 * Body: { testEmail: 'recipient@example.com' }
 */
router.post('/test-email-send', async (req, res) => {
    const { testEmail } = req.body;

    if (!testEmail) {
        return res.status(400).json({
            success: false,
            error: 'Please provide testEmail in request body'
        });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return res.status(400).json({
            success: false,
            error: 'Email not configured. Set EMAIL_USER and EMAIL_PASS in .env file.',
            instructions: 'See /video/test-email-config for setup instructions'
        });
    }

    if (!transporter) {
        return res.status(500).json({
            success: false,
            error: 'Email transporter not initialized'
        });
    }

    try {
        console.log(`\n📧 Testing email send to: ${testEmail}`);
        console.log(`   From: ${process.env.EMAIL_USER}`);
        console.log(`   Service: ${process.env.EMAIL_SERVICE || 'gmail'}`);

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: testEmail,
            subject: '🧪 Test Email - Video Session Invitation System',
            html: `
                <h2>Test Email ✅</h2>
                <p>If you're reading this, the email system is working!</p>
                <h3>Details:</h3>
                <ul>
                    <li>From: ${process.env.EMAIL_USER}</li>
                    <li>Service: ${process.env.EMAIL_SERVICE || 'gmail'}</li>
                    <li>Time: ${new Date().toLocaleString()}</li>
                </ul>
                <p style="color: green;"><strong>Email configuration is successful! 🎉</strong></p>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Test email sent successfully!`);
        console.log(`   Message ID: ${info.messageId}`);
        console.log(`   Response: ${info.response}`);

        res.json({
            success: true,
            message: '✅ Test email sent successfully!',
            details: {
                to: testEmail,
                from: process.env.EMAIL_USER,
                messageId: info.messageId,
                response: info.response,
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error(`❌ Error sending test email:`, error);
        res.status(500).json({
            success: false,
            error: 'Failed to send test email',
            details: {
                errorType: error.code || error.name,
                errorMessage: error.message,
                suggestion: getEmailErrorSuggestion(error)
            }
        });
    }
});

/**
 * POST: Send video session invitations to users
 * Body: { sessionCode, videoTitle, emails: ['email1@example.com', ...], timestamp }
 */
router.post('/send-invitations', async (req, res) => {
    try {
        const { sessionCode, videoTitle, emails } = req.body;

        if (!sessionCode || !videoTitle || !emails || !Array.isArray(emails) || emails.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: sessionCode, videoTitle, and emails array'
            });
        }

        console.log(`\n📧 Sending video invitations:`);
        console.log(`   Session: ${videoTitle}`);
        console.log(`   Code: ${sessionCode}`);
        console.log(`   Recipients: ${emails.join(', ')}`);
        console.log(`   Configured: ${process.env.EMAIL_USER ? '✅ Yes' : '❌ No'}`);

        // Check if email is configured
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.warn('⚠️ Email not configured - sending will fail');
            return res.status(400).json({
                success: false,
                error: 'Email service not configured',
                message: 'Please configure EMAIL_USER and EMAIL_PASS in .env file',
                helpLink: '/video/test-email-config'
            });
        }

        if (!transporter) {
            return res.status(500).json({
                success: false,
                error: 'Email transporter not initialized'
            });
        }

        const joinLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/join-session/${sessionCode}`;
        const successfulEmails = [];
        const failedEmails = [];

        // Send invitations to each user
        for (const email of emails) {
            try {
                const mailOptions = {
                    from: process.env.EMAIL_USER,
                    to: email,
                    subject: `You're invited to join "${videoTitle}" video session`,
                    html: `
                        <h2>Video Session Invitation 🎥</h2>
                        <p>You've been invited to join a video session!</p>
                        
                        <h3>Session Details:</h3>
                        <ul>
                            <li><strong>Title:</strong> ${videoTitle}</li>
                            <li><strong>Session Code:</strong> <code>${sessionCode}</code></li>
                            <li><strong>Time:</strong> ${new Date().toLocaleString()}</li>
                        </ul>
                        
                        <h3>How to Join:</h3>
                        <p><strong>Option 1:</strong> Click the link below:</p>
                        <p><a href="${joinLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Join Video Session</a></p>
                        
                        <p><strong>Option 2:</strong> Visit the app and enter the code: <code>${sessionCode}</code></p>
                        
                        <hr>
                        <p><small>This is an automated invitation. Please do not reply to this email.</small></p>
                    `
                };

                // Try to send email
                try {
                    console.log(`   Sending to: ${email}...`);
                    const info = await transporter.sendMail(mailOptions);
                    successfulEmails.push(email);
                    console.log(`   ✅ Sent to ${email} (ID: ${info.messageId})`);
                } catch (emailError) {
                    // If email sending fails, log the specific error
                    console.error(`   ❌ Failed to send to ${email}:`, emailError.message);
                    console.error(`   Error code: ${emailError.code}`);
                    failedEmails.push(email);
                }
            } catch (error) {
                console.error(`❌ Error processing invitation for ${email}:`, error.message);
                failedEmails.push(email);
            }
        }

        // Return response
        const allSuccess = failedEmails.length === 0;
        console.log(`\n📊 Results: ${successfulEmails.length} sent, ${failedEmails.length} failed\n`);

        res.json({
            success: allSuccess,
            message: allSuccess ? 
                `✅ All invitations sent to ${successfulEmails.length} user(s)` :
                `⚠️ Invitations sent to ${successfulEmails.length} user(s), failed for ${failedEmails.length}`,
            data: {
                sessionCode,
                videoTitle,
                totalRecipients: emails.length,
                successfulEmails: successfulEmails.length,
                failedEmails: failedEmails.length,
                failedList: failedEmails,
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('❌ Error in send-invitations:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to send invitations: ' + error.message
        });
    }
});

/**
 * Helper function to provide suggestions for email errors
 */
function getEmailErrorSuggestion(error) {
    const message = error.message || '';
    const code = error.code || '';

    if (message.includes('Invalid login') || code === 'EAUTH') {
        return 'Invalid email credentials. Check EMAIL_USER and EMAIL_PASS in .env file.';
    }
    if (message.includes('ECONNREFUSED') || message.includes('getaddrinfo')) {
        return 'Connection error. Check internet connection and email service availability.';
    }
    if (message.includes('ETIMEDOUT')) {
        return 'Connection timeout. The email server took too long to respond.';
    }
    if (message.includes('2FA') || message.includes('Less secure')) {
        return 'Gmail security issue. Use 16-char app password, not regular password.';
    }
    return 'See logs for more details. Check .env configuration.';
}

/**
 * GET: Test endpoint to verify video routes are working
 */
router.get('/test', (req, res) => {
    res.json({
        message: 'Video routes are working',
        endpoints: {
            '/test': 'This endpoint',
            '/test-email-config': 'Check email configuration',
            '/test-email-send': 'Send test email (POST with testEmail)',
            '/send-invitations': 'Send session invitations (POST)'
        },
        timestamp: new Date().toISOString()
    });
});

module.exports = router;

