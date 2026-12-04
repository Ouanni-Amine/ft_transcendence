"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { handleRegister } from "@/server/actions/auth.actions";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { registerSchema } from "@/schemas/auth.schema";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const formData = {
      name,
      email,
      password,
      confirmPassword,
      acceptedTerms: agreed as true,
    };

    const parsed = registerSchema.safeParse(formData);

    if (!parsed.success) {
      setIsLoading(false);
      setError(parsed.error.issues[0].message);
      return;
    }

    const res = await handleRegister(formData);

    setIsLoading(false);

    if (res.success) {
      setSuccess(res.message);
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setAgreed(false);
    } else {
      setError(res.message);
    }
  }

  return (
    <div className="dark flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">
            Create your account
          </h1>
          <p className="text-sm text-muted-foreground">
            Create, share, and manage your forms with your team.
          </p>
        </div>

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

          {success && (
            <p className="rounded-md border border-primary/20 bg-primary/10 p-3 text-center text-xs text-primary">
              {success}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs">
              Full Name
            </Label>
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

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
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby="password-requirements"
              required
            />
            <p
              id="password-requirements"
              className="text-xs text-muted-foreground"
            >
              At least 8 characters, with an uppercase letter, a lowercase
              letter, a number, and a symbol.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-xs">
              Confirm Password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="terms"
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(checked === true)}
            />
            <Label
              htmlFor="terms"
              className="cursor-pointer text-xs font-normal text-muted-foreground"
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

          <Button type="submit" disabled={isLoading} className="w-full h-9">
            {isLoading ? "Creating account..." : "Sign up"}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium underline text-foreground hover:text-primary"
          >
            Log in
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
