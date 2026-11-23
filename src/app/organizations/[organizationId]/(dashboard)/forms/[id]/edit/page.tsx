// =============================================================================
// EDIT PAGE  —  /organizations/[organizationId]/forms/[id]/edit
//
// A SERVER component (no "use client"): it runs on the server, loads the
// form from the database, then hands it to <EditForm>, which runs in the
// browser and does all the editing.
//
// Order of checks:
//   1. Not an admin of this organization  → redirect to the submissions page
//   2. Form missing / from another org     → "Form not found"
//   3. Otherwise                           → show the editor
// =============================================================================

import EditForm from "@/components/forms/EditForm";
import FormNotFound from "@/components/forms/FormNotFound";
import { getFormById, getMyRole } from "@/server/actions/form.actions";
import { redirect } from "next/navigation";

export default async function EditFormPage({
  params,
}: {
  // In Next.js 15+ params is a Promise, so we must await it
  params: Promise<{ organizationId: string; id: string }>;
}) {
  // get the organization id and the form id from the params [organizationId] [id]
  const { organizationId, id } = await params;

  // Authors can't edit: send them to the submissions instead
  if ((await getMyRole(organizationId)) !== "ADMIN")
    redirect(`/organizations/${organizationId}/forms/${id}/submissions`);

  // get the form by id with questions & options
  // (getFormById also returns null if the user isn't a member of its org)
  const form = await getFormById(id);

  // A form from another organization must not open here
  // (someone could paste a form id from org B into an org A URL)
  if (!form || form.organizationId !== organizationId) return <FormNotFound />;

  // return the EditForm components with form as param
  return <EditForm form={form} />;
}
