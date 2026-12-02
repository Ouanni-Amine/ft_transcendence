import "server-only";
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM;

if (!apiKey) {
  throw new Error("RESEND_API_KEY is not configured.");
}

if (!emailFrom) {
  throw new Error("EMAIL_FROM is not configured.");
}

export const resend = new Resend(apiKey);
export { emailFrom };