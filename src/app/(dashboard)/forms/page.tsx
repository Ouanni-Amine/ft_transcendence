import FormsList, { type FormsStatusWithAll } from "@/components/forms/FormList";
import { type FormItem, getFormsByOrg } from "@/server/actions/form.actions";

// we should have a helper to get the active organization

export default async function FormsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string, page? : string }>;
}) {
  const { status, q, page } = await searchParams;
  const forms: FormItem[] = await getFormsByOrg({page : Number(page) || 1, orgId: "1", status: (status || "ALL") as FormsStatusWithAll, q: q || ""});
  return <FormsList forms={forms}></FormsList>;
}
