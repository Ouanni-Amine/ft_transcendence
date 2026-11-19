import FormsList, {
  type FormsStatusWithAll,
} from "@/components/forms/FormList";
import { type FormItem, getFormsByOrg } from "@/server/actions/form.actions";

export default async function FormsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{
    status?: string;
    q?: string;
    page?: string;
    date?: string;
  }>;
}) {
  const { organizationId } = await params;
  const { status, q, page, date } = await searchParams;
  const forms: FormItem[] = await getFormsByOrg({
    page: Number(page) || 1,
    date: date || "desc",
    orgId: organizationId,
    status: (status || "ALL") as FormsStatusWithAll,
    q: q || "",
  });
  return <FormsList forms={forms} orgId={organizationId}></FormsList>;
}
