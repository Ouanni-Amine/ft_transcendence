import "server-only";
import { Resend } from "resend";

type Email = {
  to: string;
  subject: string;
  html: string;
};

export async function sendEmail(email: Email) {
  const apiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM;

  if (!apiKey || !emailFrom) {
    console.error("Email is not configured.");
    return;
  }

  const resend = new Resend(apiKey);
  const { error } =  await resend.emails.send({
    from: emailFrom,
    to: email.to,
    html: email.html,
    subject: email.subject
  })

  if (error) {
    console.error("Could not send email:", error);
  }
}
