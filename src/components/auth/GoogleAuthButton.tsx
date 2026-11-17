"use client";

import { Button } from "../ui/button";
import { FaGoogle } from "react-icons/fa6";

export function GoogleAuthButton() {
  function redirectToGoogle() {
    const clientId = process.env.NEXT_PUBLIC_CLIENT_ID as string;
    const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_GOOGLE_URI as string;
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&response_type=code&scope=openid%20email%20profile`;

    window.location.href = googleAuthUrl;
  }
  return (
    <div className="space-y-3">
      <Button
        variant="outline"
        className="w-full h-10 font-medium border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground"
        type="button"
        onClick={redirectToGoogle}
      >
        <FaGoogle className="w-5 h-5" />
        Continue with Google
      </Button>
    </div>
  );
}
