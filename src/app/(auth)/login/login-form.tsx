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
import { loginSchema } from "@/schemas/auth.schema";

type LoginFormProps = {
  verifyMessage: string | null;
  verifyOk: boolean;
};

export default function LoginForm({ verifyMessage, verifyOk }: LoginFormProps) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const parsed = loginSchema.safeParse({ email, password });

    if (!parsed.success) {
      setIsLoading(false);
      setError(parsed.error.issues[0].message);
      return;
    }

    const res = await handleLogin({ email, password });

    setIsLoading(false);

    if (res.success) {
      router.push("/organizations");
      router.refresh();
    } else {
      setError(res.message);
    }
  }

  return (
    <div className="dark flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">
            Welcome back
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to sign in to your account
          </p>
        </div>

        {verifyMessage && (
          <p
            className={`rounded-md border p-3 text-center text-xs ${
              verifyOk
                ? "border-primary/20 bg-primary/10 text-primary"
                : "border-destructive/20 bg-destructive/10 text-destructive"
            }`}
          >
            {verifyMessage}
          </p>
        )}

        <GoogleAuthButton />

        <Separator />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 text-left"
        >
          {error && (
            <p className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-center text-xs text-destructive">
              {error}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="m@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" disabled={isLoading} className="w-full h-9">
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium underline text-foreground hover:text-primary"
          >
            Sign up
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
