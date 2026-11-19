import { getFormResponses } from "@/server/actions/form.actions";
import FormsSubClientPage from "./_client/clientPage";
import { prisma } from "@/lib/prisma";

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

  const [result, insight] = await Promise.all([
    getFormResponses(id, date ?? "desc"),
    prisma.insights.findUnique({
      where: {
        formId: id,
      },
    }),
  ]);

  if (!result) return <>Error</>;

  const visits = insight?.visits ?? 0;


  return <FormsSubClientPage visits={visits} form={result} />;
};

export default page;
