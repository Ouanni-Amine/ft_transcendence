"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import type { OrganizationRole } from "@/generated/prisma/enums";
import { handleAddMember } from "@/server/actions/organization.actions";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const INITIAL_FORM = { email: "", role: "EDITOR" as OrganizationRole };

export default function InviteMember({
  organizationId,
}: {
  organizationId: string;
}) {
  const invite = useAction();
  const [form, setForm] = useState(INITIAL_FORM);

  function openInvite() {
    setForm(INITIAL_FORM);
    invite.open();
  }

  return (
    <>
      <Button size="sm" onClick={openInvite}>
        <UserPlus className="size-3.5 mr-2" />
        Invite member
      </Button>

      <ActionDialog
        dialog={invite}
        title="Invite member"
        description="Send an invitation by email and choose the role."
        submitLabel="Send invitation"
        onAction={() => handleAddMember(organizationId, form.email, form.role)}
      >
        <Input
          type="email"
          required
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
