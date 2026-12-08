import { Resend } from "resend";

export async function sendDecisionEmail(candidate, subject, message) {
  if (!process.env.RESEND_API_KEY) {
    return { success: true, data: { delivered: false, reason: "RESEND_API_KEY not configured", subject, message } };
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({ from: "AgenticHire <onboarding@resend.dev>", to: candidate.email, subject, html: `<p>${message}</p>` });
  return { success: true, data: { delivered: true, subject } };
}

export async function sendReminderEmail(candidate) {
  return sendDecisionEmail(candidate, "Reminder", "Please complete the next step in your application.");
}
