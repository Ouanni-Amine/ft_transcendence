"use client";

import { useEffect, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  handleGetAccount,
  handleUpdateName,
  handleDeleteAccount,
} from "@/server/actions/account.actions";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");

  useEffect(() => {
    handleGetAccount().then((result) => {
      if (result.success) {
        setName(result.data.name);
        setEmail(result.data.email);
      }
    });
  }, []);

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

            <div>
              <Button type="button" onClick={() => handleUpdateName({ name })}>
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
            <Button type="button" variant="outline">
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

          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" variant="destructive" className="mt-6">
                <Trash2 className="size-3.5" strokeWidth={1.75} />
                Delete account
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete your account?</DialogTitle>
                <DialogDescription>
                  This action is permanent. Type <strong>{email}</strong> to
                  confirm.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-2">
                <Label htmlFor="delete-confirmation">Email</Label>
                <Input
                  id="delete-confirmation"
                  value={confirmationEmail}
                  onChange={(event) => setConfirmationEmail(event.target.value)}
                  placeholder={email}
                />
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={confirmationEmail !== email}
                  onClick={() => {
                    handleDeleteAccount(confirmationEmail);
                  }}
                >
                  Delete account
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>
      </div>
    </main>
  );
}
