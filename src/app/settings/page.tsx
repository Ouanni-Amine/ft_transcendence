"use client";

import { useEffect, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { downloadFile } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import ErrorCard from "@/components/organization/error-card";
import {
  deleteAccountSchema,
  updateNameSchema,
} from "@/schemas/account.schema";
import {
  handleGetAccount,
  handleUpdateName,
  handleDeleteAccount,
  handleExportMyData,
} from "@/server/actions/account.actions";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [error, setError] = useState("");
  const deleteAccount = useAction();

  useEffect(() => {
    handleGetAccount().then((result) => {
      if (result.success) {
        setName(result.data.name);
        setEmail(result.data.email);
      } else setError(result.message);
    });
  }, []);
  async function exportMyData() {
    const result = await handleExportMyData();

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    downloadFile({
      data: result.data,
      fileName: "my-data.json",
      mimeType: "application/json",
    });
  }
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12 md:px-6">
      <header>
        <h1 className="mt-2 text-3xl font-medium tracking-tight text-foreground">
          Account settings
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage your profile and personal data.
        </p>
      </header>

      <div className="mt-12 space-y-12">
        <section className="border-b border-border pb-12">
          <div>
            <h2 className="text-base font-medium text-foreground">Profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Update the name displayed to organization members.
            </p>
          </div>

          <div className="mt-6 grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={email} disabled />
            </div>

            {error && <ErrorCard message={error} />}

            <div>
              <Button
                type="button"
                onClick={async () => {
                  const parsed = updateNameSchema.safeParse({ name });

                  if (!parsed.success) {
                    setError(parsed.error.issues[0].message);
                    return;
                  }

                  setError("");

                  const result = await handleUpdateName({ name });
                  if (!result.success) setError(result.message);
                }}
              >
                Save changes
              </Button>
            </div>
          </div>
        </section>

        <section className="border-b border-border pb-12">
          <div>
            <h2 className="text-base font-medium text-foreground">Your data</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Download a readable copy of your account data.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline"  onClick={exportMyData}>
              <Download className="size-3.5" strokeWidth={1.75} />
              Download my data
            </Button>
            <p className="text-xs text-muted-foreground">
              A confirmation email will be sent after the export is ready.
            </p>
          </div>
        </section>

        <section>
          <div>
            <h2 className="text-base font-medium text-destructive">
              Delete account
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Permanently delete your account and personal data.
            </p>
          </div>

          <Button
            type="button"
            variant="destructive"
            className="mt-6"
            onClick={deleteAccount.open}
          >
            <Trash2 className="size-3.5" strokeWidth={1.75} />
            Delete account
          </Button>

          <ActionDialog
            dialog={deleteAccount}
            title="Delete your account?"
            description={`This action is permanent. Type ${email} to confirm.`}
            submitLabel="Delete account"
            variant="destructive"
            onAction={async () => {
              const parsed = deleteAccountSchema.safeParse({
                confirmationEmail,
              });

              if (!parsed.success) {
                return {
                  success: false,
                  message: parsed.error.issues[0].message,
                };
              }

              if (parsed.data.confirmationEmail !== email) {
                return {
                  success: false,
                  message: "Email confirmation does not match",
                };
              }
              return handleDeleteAccount(confirmationEmail);
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="delete-confirmation">Email</Label>
              <Input
                id="delete-confirmation"
                value={confirmationEmail}
                onChange={(event) => setConfirmationEmail(event.target.value)}
                placeholder={email}
              />
            </div>
          </ActionDialog>
        </section>
      </div>
    </main>
  );
}
