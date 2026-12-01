"use client";

import { Button } from "@/components/ui/button";
import { prepareGoogleLogin } from "@/server/actions/auth.actions";
import { FaGoogle } from "react-icons/fa6";

type GoogleAuthButtonProps = {
  onError?: (message: string) => void;
};

export function GoogleAuthButton({ onError }: GoogleAuthButtonProps) {
  async function redirectToGoogle() {
    try {
      const clientId = process.env.NEXT_PUBLIC_CLIENT_ID as string;
      const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_GOOGLE_URI as string;
      const state = await prepareGoogleLogin();

      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
        redirectUri,
      )}&response_type=code&scope=openid%20email%20profile&prompt=select_account&state=${encodeURIComponent(state)}`;

      window.location.href = googleAuthUrl;
    } catch {
      onError?.("Could not start Google sign-in. Please try again.");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full h-9"
      onClick={redirectToGoogle}
    >
      <FaGoogle className="size-4 mr-2" />
      Continue with Google
    </Button>
  );
}
