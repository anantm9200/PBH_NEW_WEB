// Cloudflare Turnstile & Anti-Spam verification helper for Vercel serverless functions

import { createHmac, timingSafeEqual } from "node:crypto";

const TEST_SECRET_KEY = "1x0000000000000000000000000000000AA"; // Cloudflare official always-pass test key

// A Turnstile token can be verified with Cloudflare only ONCE. Each form submission
// makes several API calls (save to database + emails), so the token is verified a
// single time by /api/verify-human, which hands back a short-lived signed pass.
// The other calls present that pass instead of re-verifying the same token.
const PASS_TTL_MS = 3 * 60 * 1000;

const signPass = (secret, token, expiresAt) =>
  createHmac("sha256", secret).update(`${token}.${expiresAt}`).digest("hex");

/**
 * Creates a signed pass proving this exact token was already verified.
 * @returns {string|null} pass, or null when Turnstile is not configured
 */
export function issueTurnstilePass(token) {
  const secret = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;
  if (!secret || !token) return null;
  const expiresAt = Date.now() + PASS_TTL_MS;
  return `${expiresAt}.${signPass(secret, token, expiresAt)}`;
}

function isValidTurnstilePass(pass, token, secret) {
  if (typeof pass !== "string" || !token) return false;
  const dot = pass.indexOf(".");
  if (dot < 1) return false;
  const expiresAt = Number(pass.slice(0, dot));
  const signature = pass.slice(dot + 1);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const expected = signPass(secret, token, expiresAt);
  if (signature.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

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

  // 3. This token was already verified moments ago for the same submission
  if (isValidTurnstilePass(req?.body?.turnstilePass, token, secret)) {
    return { success: true, viaPass: true };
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

