import PageHeader from "@/components/organization/page-header";
import ErrorCard from "@/components/organization/error-card";
import { getInvitationPreview } from "@/server/actions/invitation.actions";
import InvitationActions from "./invitation-actions";

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const result = await getInvitationPreview(token);

  return (
    <div className="mx-auto w-full max-w-content px-4 pt-4 pb-8 md:px-6">
      <div className="h-7 mb-2" />
      <div className="space-y-6">
        <PageHeader
          title="Organization invitation"
          description="Review the invitation and choose how to respond."
        />

        {result.success ? (
          <div className="rounded-lg border p-4 space-y-3">
            <p className="text-sm">
              You have been invited to join{" "}
              <strong>{result.data.organizationName}</strong> as{" "}
              {result.data.role.toLowerCase()}.
            </p>
            <InvitationActions
              token={token}
              organizationId={result.data.organizationId}
            />
          </div>
        ) : (
          <ErrorCard message={result.message} />
        )}
      </div>
    </div>
  );
}
