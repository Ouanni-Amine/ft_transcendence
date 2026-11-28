"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import RowMenu from "@/components/organization/row-menu";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import {
  handleUpdateOrganization,
  handleDeleteOrganization,
} from "@/server/actions/organization.actions";
import PermissionNotice from "@/components/organization/permission-notice";
import { organizationSchema } from "@/schemas/organization.schema";

type OrganizationActionsProps = {
  organizationId: string;
  name: string;
  description: string | null;
  canManage: boolean;
};

export default function OrganizationActions({
  organizationId,
  name,
  description,
  canManage,
}: OrganizationActionsProps) {
  const update = useAction();
  const remove = useAction();
  const [denied, setDenied] = useState(false);
  const [form, setForm] = useState({ name, description: description ?? "" });

  function openUpdate() {
    setForm({ name, description: description ?? "" });
    update.open();
  }

  function guard(action: () => void) {
    return () => {
      if (!canManage) {
        setDenied(true);
        return;
      }
      action();
    };
  }

  return (
    <>
      <RowMenu label="Organization actions">
        <DropdownMenuItem onSelect={guard(openUpdate)}>
          <Pencil className="size-3.5 mr-2" />
          Update
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={guard(remove.open)}>
          <Trash2 className="size-3.5 mr-2" />
          Delete organization
        </DropdownMenuItem>
      </RowMenu>

      {denied && (
        <PermissionNotice
          message="You need admin permissions to manage this organization."
          onClose={() => setDenied(false)}
        />
      )}

      <ActionDialog
        dialog={update}
        title="Update organization"
        description="Edit your organization name and description."
        submitLabel="Save changes"
        onAction={async () => {
          const parsed = organizationSchema.safeParse(form);

          if (!parsed.success) {
            return { success: false, message: parsed.error.issues[0].message };
          }

          return handleUpdateOrganization(organizationId, form);
        }}
      >
        <Input
          required
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Input
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </ActionDialog>

      <ActionDialog
        dialog={remove}
        title="Delete organization?"
        description={`Are you sure you want to delete ${name}? This action cannot be undone.`}
        submitLabel="Delete organization"
        variant="destructive"
        onAction={() => handleDeleteOrganization(organizationId)}
      />
    </>
  );
}
