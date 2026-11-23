"use client";

import { ShieldCheck, UserMinus } from "lucide-react";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import RowMenu from "@/components/organization/row-menu";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import { ROLE_STYLES } from "@/lib/organization";
import type { OrganizationRole } from "@/generated/prisma/enums";
import {
  handleChangeMemberRole,
  handleRemoveMember,
} from "@/server/actions/organization.actions";

type MemberActionsProps = {
  organizationId: string;
  userId: string;
  name: string;
  role: OrganizationRole;
};

export default function MemberActions({
  organizationId,
  userId,
  name,
  role,
}: MemberActionsProps) {
  const changeRole = useAction();
  const remove = useAction();

  const nextRole: OrganizationRole = role === "ADMIN" ? "EDITOR" : "ADMIN";
  const nextLabel = ROLE_STYLES[nextRole].label.toLowerCase();

  return (
    <>
      <RowMenu label="Member actions">
        <DropdownMenuItem onSelect={changeRole.open}>
          <ShieldCheck className="size-3.5 mr-2" />
          Make {nextLabel}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={remove.open}>
          <UserMinus className="size-3.5 mr-2" />
          Remove member
        </DropdownMenuItem>
      </RowMenu>

      <ActionDialog
        dialog={changeRole}
        title={`Make ${name} ${nextLabel}?`}
        description={`${name} will get ${nextLabel} permissions.`}
        submitLabel={`Make ${nextLabel}`}
        onAction={() =>
          handleChangeMemberRole(organizationId, userId, nextRole)
        }
      />

      <ActionDialog
        dialog={remove}
        title="Remove member?"
        description={`Remove ${name} from this organization?`}
        submitLabel="Remove member"
        variant="destructive"
        onAction={() => handleRemoveMember(organizationId, userId)}
      />
    </>
  );
}
