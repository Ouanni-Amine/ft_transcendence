"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import type { OrganizationRole } from "@/generated/prisma/enums";
import { handleInviteMember } from "@/server/actions/invitation.actions";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PermissionNotice from "@/components/organization/permission-notice";
import { inviteMemberSchema } from "@/schemas/organization.schema";

const INITIAL_FORM = { email: "", role: "EDITOR" as OrganizationRole };

export default function InviteMember({
  organizationId,
  canManage,
}: {
  organizationId: string;
  canManage: boolean;
}) {
  const invite = useAction();
  const [form, setForm] = useState(INITIAL_FORM);
  const [denied, setDenied] = useState(false);

  function openInvite() {
    if (!canManage) {
      setDenied(true);
      return;
    }
    setForm(INITIAL_FORM);
    invite.open();
  }

  return (
    <>
      <Button size="sm" onClick={openInvite}>
        <UserPlus className="size-3.5 mr-2" />
        Invite member
      </Button>

      {denied && (
        <PermissionNotice
          message="You need admin permissions to invite members."
          onClose={() => setDenied(false)}
        />
      )}

      <ActionDialog
        dialog={invite}
        title="Invite member"
        description="Send an invitation by email and choose the role."
        submitLabel="Send invitation"
        onAction={async () => {
          const parsed = inviteMemberSchema.safeParse({ email: form.email });

          if (!parsed.success)
            return { success: false, message: parsed.error.issues[0].message };

          return handleInviteMember(organizationId, form.email, form.role);
        }}
      >
        <Input
          type="email"
          required
          maxLength={200}
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Select
          value={form.role}
          onValueChange={(value) =>
            setForm({ ...form, role: value as OrganizationRole })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="EDITOR">Editor</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
      </ActionDialog>
    </>
  );
}
