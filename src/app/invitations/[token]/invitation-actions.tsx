"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import {
  handleAcceptInvitation,
  handleRejectInvitation,
} from "@/server/actions/invitation.actions";

type InvitationActionsProps = {
  token: string;
  organizationId: string;
};

export default function InvitationActions({
  token,
  organizationId,
}: InvitationActionsProps) {
  const accept = useAction();
  const reject = useAction();
  const router = useRouter();

  async function acceptAndRedirect() {
    const result = await handleAcceptInvitation(token);
    if (result.success)
      router.replace(`/organizations/${organizationId}/dashboard`);
    return result;
  }

  async function rejectAndRedirect() {
    const result = await handleRejectInvitation(token);
    if (result.success) router.replace("/organizations");
    return result;
  }

  return (
    <>
      <div className="flex gap-2">
        <Button onClick={accept.open}>Accept</Button>
        <Button variant="outline" onClick={reject.open}>
          Reject
        </Button>
      </div>

      <ActionDialog
        dialog={accept}
        title="Accept invitation?"
        description="You will become a member of this organization."
        submitLabel="Accept"
        onAction={acceptAndRedirect}
      />

      <ActionDialog
        dialog={reject}
        title="Reject invitation?"
        description="This invitation will be declined."
        submitLabel="Reject"
        variant="destructive"
        onAction={rejectAndRedirect}
      />
    </>
  );
}
