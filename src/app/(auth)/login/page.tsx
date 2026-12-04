import { handleVerifyEmail } from "@/server/actions/auth.actions";
import LoginForm from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ verify?: string }>;
}) {
  const { verify } = await searchParams;

  let verifyMessage: string | null = null;
  let verifyOk = false;

  if (verify) {
    const res = await handleVerifyEmail(verify);
    verifyOk = res.success;
    verifyMessage = res.success
      ? "Email verified successfully. You can now sign in."
      : res.message;
  }

  return <LoginForm verifyMessage={verifyMessage} verifyOk={verifyOk} />;
}
