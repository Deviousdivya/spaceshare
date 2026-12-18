import { log } from "./logger";

type Message = { to: string; subject: string; html: string; text: string };

/** Sends through Resend's HTTP API. Without RESEND_API_KEY it logs and no-ops so local/dev flows still work. */
export async function sendEmail(m: Message): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    log.info("email skipped (RESEND_API_KEY not set)", { to: m.to, subject: m.subject });
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "SpaceShare <onboarding@resend.dev>", to: [m.to], subject: m.subject, html: m.html, text: m.text }),
    });
    if (!res.ok) {
      log.error("email send failed", await res.text(), { to: m.to });
      return false;
    }
    return true;
  } catch (e) {
    log.error("email send threw", e, { to: m.to });
    return false;
  }
}
