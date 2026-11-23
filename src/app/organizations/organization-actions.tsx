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

type OrganizationActionsProps = {
  organizationId: string;
  name: string;
  description: string | null;
};

export default function OrganizationActions({
  organizationId,
  name,
  description,
}: OrganizationActionsProps) {
  const update = useAction();
  const remove = useAction();
  const [form, setForm] = useState({ name, description: description ?? "" });

  function openUpdate() {
    setForm({ name, description: description ?? "" });
    update.open();
  }

  return (
    <>
      <RowMenu label="Organization actions">
        <DropdownMenuItem onSelect={openUpdate}>
          <Pencil className="size-3.5 mr-2" />
          Update
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={remove.open}>
          <Trash2 className="size-3.5 mr-2" />
          Delete organization
        </DropdownMenuItem>
      </RowMenu>

      <ActionDialog
        dialog={update}
        title="Update organization"
        description="Edit your organization name and description."
        submitLabel="Save changes"
        onAction={() => handleUpdateOrganization(organizationId, form)}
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
