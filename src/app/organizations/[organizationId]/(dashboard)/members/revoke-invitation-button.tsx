"use client";

import { Button } from "@/components/ui/button";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import { handleRevokeInvitation } from "@/server/actions/invitation.actions";

type RevokeInvitationButtonProps = {
  organizationId: string;
  invitationId: string;
  email: string;
};

export default function RevokeInvitationButton({
  organizationId,
  invitationId,
  email,
}: RevokeInvitationButtonProps) {
  const revoke = useAction();

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="border-destructive text-destructive hover:bg-destructive hover:text-destructive"
        onClick={revoke.open}
      >
        Revoke
      </Button>

      <ActionDialog
        dialog={revoke}
        title="Revoke invitation?"
        description={`The invitation sent to ${email} will no longer be valid.`}
        submitLabel="Revoke"
        variant="destructive"
        onAction={() => handleRevokeInvitation(organizationId, invitationId)}
      />
    </>
  );
}
