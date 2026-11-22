"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { handleLogin } from "@/server/actions/auth.actions";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const res = await handleLogin({ email, password });

    setIsLoading(false);

    if (res.success) {
      router.push("/organizations");
      router.refresh();
    } else {
      setError(res.message || "Login failed");
    }
  }

  return (
    <div className="dark flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome back
          </h1>
          <p className="text-sm text-foreground-secondary">
            Enter your credentials to sign in to your account
          </p>
        </div>

        <GoogleAuthButton />

        <div className="relative py-1">
          <Separator className="bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {error && (
            <div className="p-3 text-sm text-destructive bg-destructive/15 border border-destructive/30 rounded-md text-center">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label
              htmlFor="email"
              className="text-foreground font-medium text-xs"
            >
              Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="m@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 border-input bg-card text-foreground focus-visible:ring-ring"
              required
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password"
                className="text-foreground font-medium text-xs"
              >
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs text-foreground-secondary hover:text-foreground underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 border-input bg-card text-foreground focus-visible:ring-ring"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 font-medium bg-foreground text-background hover:bg-foreground/90 transition-colors mt-2"
          >
            {isLoading ? "SIGNING IN..." : "SIGN IN"}
          </Button>
        </form>

        {/* Footer Links */}
        <div className="space-y-2 text-xs text-foreground-secondary pt-1">
          <p>
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="underline font-medium text-foreground hover:text-primary"
            >
              Sign up
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
