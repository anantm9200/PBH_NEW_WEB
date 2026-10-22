// Cloudflare Turnstile & Anti-Spam verification helper for Vercel serverless functions

const TEST_SECRET_KEY = "1x0000000000000000000000000000000AA"; // Cloudflare official always-pass test key

/**
 * Checks if a honeypot field was filled by a bot.
 * @param {object} body - Request body
 * @returns {boolean} true if a bot filled the honeypot
 */
export function isHoneypotTriggered(body = {}) {
  if (!body || typeof body !== "object") return false;
  // If any of these decoy honeypot fields contain data, it's a bot
  const hpFields = ["hp_company_website", "b_fake_url", "honeypot", "_gotcha"];
  for (const field of hpFields) {
    if (body[field] && String(body[field]).trim().length > 0) {
      return true;
    }
  }
  return false;
}

/**
 * Verifies a Cloudflare Turnstile token with Cloudflare's siteverify API.
 * @param {string} token - The client Turnstile token
 * @param {object} req - The incoming HTTP request
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function verifyTurnstileToken(token, req = null) {
  const secret = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;

  // 1. SAFEGUARD: If production Turnstile secret is not configured in Vercel yet,
  // allow the submission through safely (Honeypot + IP Rate Limiter still protect the form).
  // This guarantees nothing ever breaks for real users.
  if (!secret) {
    return { success: true, bypassed: true };
  }

  // 2. If live secret key is active, verify the client token
  if (!token) {
    return { success: false, error: "Security verification required. Please try submitting again." };
  }

  try {
    const remoteIp = req ? (req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim() : "";
    const formData = new URLSearchParams();
    formData.append("secret", secret);
    formData.append("response", token);
    if (remoteIp) {
      formData.append("remoteip", remoteIp);
    }

    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    const result = await response.json();
    if (!result.success) {
      console.warn("[Turnstile] Verification failed:", result["error-codes"]);
      return {
        success: false,
        error: "Security verification failed. Please refresh and try again.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("[Turnstile] Cloudflare API network exception:", error);
    // Fail-open on third-party network outage so genuine clients are never blocked
    return { success: true, degraded: true };
  }
}

