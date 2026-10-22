import { verifyTurnstileToken, isHoneypotTriggered } from './_verify-turnstile.js';

// Simple in-memory rate limiter per IP (max 5 requests per 10 min window)
const rateLimitMap = new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Silent Honeypot Trap: if bot filled decoy field, pretend success but do nothing
  if (isHoneypotTriggered(req.body)) {
    console.warn('[Anti-Spam] Bot trapped by honeypot in send-email');
    return res.status(200).json({ success: true, message: 'Message received.' });
  }

  // 2. Turnstile Verification
  const verification = await verifyTurnstileToken(req.body.turnstileToken, req);
  if (!verification.success) {
    return res.status(403).json({ success: false, error: verification.error });
  }

  // 3. IP Rate Limiting
  const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const history = rateLimitMap.get(ip) || [];
  const recent = history.filter(ts => now - ts < windowMs);
  if (recent.length >= 5) {
    return res.status(429).json({ success: false, error: 'Too many requests. Please try again later.' });
  }
  recent.push(now);
  rateLimitMap.set(ip, recent);

  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const rawEmailFrom = process.env.EMAIL_FROM || 'PurpleBlue House <no-reply@emails.liaisonit.com>';
  // If the env variable uses 'PBH Client', force it to use 'PurpleBlue House' as requested by the user
  const EMAIL_FROM = rawEmailFrom.replace('PBH Client', 'PurpleBlue House');
  const EMAIL_TO = 'namaste@purplebluehouse.com';

  if (!RESEND_API_KEY) {
    return res.status(500).json({ success: false, error: 'Missing RESEND_API_KEY environment variable.' });
  }

  const { subject, htmlContent, attachments } = req.body;
  
  // Always use the internal admin email to prevent open relay vulnerability
  const recipientEmail = EMAIL_TO;

  try {
    const payload = {
      from: EMAIL_FROM,
      to: recipientEmail,
      subject: subject,
      html: htmlContent
    };

    if (attachments && attachments.length > 0) {
      payload.attachments = attachments;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to send email via Resend');
    }
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Error in send-email API:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
