"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { handleRegister } from "@/server/actions/auth.actions";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const res = await handleRegister({
      name,
      email,
      password,
      confirmPassword,
      acceptedTerms: agreed as true,
    });

    setIsLoading(false);

    if (res.success) {
      router.push("/login");
      router.refresh();
    } else {
      setError(res.message || "Registration failed");
    }
  }

  return (
    <div className="dark flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Create your account
          </h1>
          <p className="text-sm text-foreground-secondary">
            Create, share, and manage your forms with your team.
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
              htmlFor="name"
              className="text-foreground font-medium text-xs"
            >
              Full Name
            </Label>
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 border-input bg-card text-foreground focus-visible:ring-ring"
              required
            />
          </div>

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
            <Label
              htmlFor="password"
              className="text-foreground font-medium text-xs"
            >
              Password
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby="password-requirements"
              className="h-10 border-input bg-card text-foreground focus-visible:ring-ring"
              required
            />
            <p
              id="password-requirements"
              className="text-xs text-foreground-secondary"
            >
              At least 8 characters, with an uppercase letter, a lowercase
              letter, a number, and a symbol.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="confirmPassword"
              className="text-foreground font-medium text-xs"
            >
              Confirm Password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-10 border-input bg-card text-foreground focus-visible:ring-ring"
              required
            />
          </div>

          <div className="flex items-center space-x-2 pt-1">
            <Checkbox
              id="terms"
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(checked === true)}
              className="border-input bg-card data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
            />
            <Label
              htmlFor="terms"
              className="text-xs font-normal cursor-pointer text-foreground-secondary"
            >
              I agree to the{" "}
              <Link
                href="/terms"
                className="underline text-foreground hover:text-primary"
              >
                Terms & Privacy
              </Link>
            </Label>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 font-medium bg-foreground text-background hover:bg-foreground/90 transition-colors"
          >
            {isLoading ? "CREATING ACCOUNT..." : "SIGN UP"}
          </Button>
        </form>

        <div className="space-y-2 text-xs text-foreground-secondary pt-1">
          <p>
            Already have an account?{" "}
            <Link
              href="/login"
              className="underline font-medium text-foreground hover:text-primary"
            >
              Log in
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
