import { verifyTurnstileToken, issueTurnstilePass, isHoneypotTriggered } from "./_verify-turnstile.js";

// Verifies the Cloudflare Turnstile token ONCE for a form submission and returns a
// short-lived signed pass. The form then sends that pass with each of its API calls
// (save + emails), because Cloudflare rejects a token that is verified a second time.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  if (isHoneypotTriggered(req.body)) {
    return res.status(200).json({ success: true, pass: null });
  }

  const token = req.body?.turnstileToken;
  // Ignore any pass sent here: this endpoint must always check with Cloudflare.
  const verification = await verifyTurnstileToken(token, { headers: req.headers, socket: req.socket });
  if (!verification.success) {
    return res.status(403).json({ success: false, error: verification.error });
  }

  return res.status(200).json({ success: true, pass: issueTurnstilePass(token) });
}
