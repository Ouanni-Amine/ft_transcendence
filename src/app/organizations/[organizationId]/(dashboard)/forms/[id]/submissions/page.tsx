import { getFormResponses } from "@/server/actions/form.actions";
import FormsSubClientPage from "./_client/clientPage";

const page = async ({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string | null; id: string }>;
  searchParams: Promise<{ date: string | null }>;
}) => {
  const { organizationId, id } = await params;
  const { date } = await searchParams;
  if (!organizationId || !id) return <>Error</>;

  const result = await getFormResponses(id, date ?? "desc");
  if (!result) return <>ERROR</>;

  return <FormsSubClientPage form={result} />;
};

export default page;
