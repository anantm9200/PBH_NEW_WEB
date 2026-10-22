import { createClient } from "@supabase/supabase-js";
import { isHoneypotTriggered } from "./_verify-turnstile.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  // Honeypot check
  if (isHoneypotTriggered(req.body)) {
    return res.status(200).json({ success: true, data: [] });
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

  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      error: "Missing required field: email.",
    });
  }

  try {
    const { data, error } = await supabase.from("newsletter_subscribers").insert({
      email,
    }).select();

    if (error) throw error;

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Error saving newsletter subscriber to Supabase:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
