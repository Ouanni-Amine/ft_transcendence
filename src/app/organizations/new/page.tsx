"use client";

import { useState, FormEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import PageHeader from "@/components/organization/page-header";
import ErrorCard from "@/components/organization/error-card";
import { handleCreateOrganization } from "@/server/actions/organization.actions";
import { organizationSchema } from "@/schemas/organization.schema";

type FieldProps = {
  id: string;
  label: ReactNode;
  counter?: string;
  children: ReactNode;
};

function Field({ id, label, counter, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        {counter && (
          <span className="text-xs text-muted-foreground">{counter}</span>
        )}
      </div>
      {children}
    </div>
  );
}

export default function NewOrganizationPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const parsed = organizationSchema.safeParse({ name, description });

    if (!parsed.success) {
      setIsLoading(false);
      setError(parsed.error.issues[0].message);
      return;
    }

    const res = await handleCreateOrganization({ name, description });

    setIsLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    router.push(`/organizations/${res.data.id}/dashboard`);
    router.refresh();
  }

  return (
    <div className="w-full max-w-content mx-auto space-y-6 px-4 pt-4 pb-12 md:px-6">
      <div>
        <Link
          href="/organizations"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Back to organizations
        </Link>
      </div>

      <PageHeader
        eyebrow="Workspace"
        title="Create organization"
        description="Set up a dedicated workspace for your team's forms and members."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-xl bg-card p-6"
      >
        <Field
          id="org-name"
          label={
            <>
              Organization name <span className="text-primary">*</span>
            </>
          }
          counter={`${name.length}/48`}
        >
          <Input
            id="org-name"
            autoFocus
            maxLength={48}
            required
            placeholder="e.g. Transcendence Studio"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

        <Field
          id="org-description"
          label="Description"
          counter={`Optional · ${description.length}/140`}
        >
          <Textarea
            id="org-description"
            rows={3}
            maxLength={140}
            placeholder="Workshop registrations, event check-ins, and team feedback..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="resize-none"
          />
        </Field>

        {error && <ErrorCard message={error} />}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            You will be assigned as Admin
          </p>

          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/organizations">Cancel</Link>
            </Button>

            <Button type="submit" size="sm" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="size-3.5 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create organization"
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
