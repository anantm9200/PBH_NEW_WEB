import { createClient } from "@supabase/supabase-js";
import { verifyTurnstileToken, isHoneypotTriggered } from "./_verify-turnstile.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  // Honeypot check
  if (isHoneypotTriggered(req.body)) {
    return res.status(200).json({ success: true, data: [] });
  }

  // Turnstile check
  const verification = await verifyTurnstileToken(req.body.turnstileToken, req);
  if (!verification.success) {
    return res.status(403).json({ success: false, error: verification.error });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({
      success: false,
      error: "Missing Supabase environment variables.",
    });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  const { name, email, phone, linkedin, summary } = req.body;

  if (!name || !email) {
    return res.status(400).json({ success: false, error: "Name and email are required." });
  }

  try {
    const { data, error } = await supabase.from("job_applications").insert({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      linkedin: String(linkedin).trim(),
      summary: String(summary).trim()
    }).select();

    if (error) throw error;

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Error saving job application to Supabase:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
