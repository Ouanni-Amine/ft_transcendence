import FormNotFound from "@/components/forms/FormNotFound";
import FormStopped from "@/components/forms/FormStopped";
import SubmitForm from "@/components/forms/SubmitForm";
import { getFormById, getMyRole } from "@/server/actions/form.actions";

export default async function SubmitFormPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { id } = await params;
  const { preview } = await searchParams;

  const form = await getFormById(id, false);
  if (!form) return <FormNotFound />;

  const isMember = (await getMyRole(form.organizationId)) !== null;
  if (!preview || !isMember) {
    if (form.status == "DRAFT") return <FormNotFound />;
    if (form.status == "CLOSED") return <FormStopped title={form.title} />;
  }

  return (
    <div className="">
      <div className="h-35 bg-violet-400 relative"></div>
      <div className="max-w-2xl mx-auto py-16 relative px-4">
        <div className="absolute top-0 -translate-y-1/2 w-18 h-18 border-4 border-background rounded-full bg-black text-white font-bold text-4xl overflow-hidden flex justify-center items-center ">
          {form.title ?  form.title[0] : "🗓️"}
        </div>
        <SubmitForm form={form} />
      </div>
    </div>
  );
}
