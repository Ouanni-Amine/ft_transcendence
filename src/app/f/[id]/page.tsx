import FormNotFound from "@/components/forms/FormNotFound";
import SubmitForm from "@/components/forms/SubmitForm";
import { getFormById } from "@/server/actions/form.actions";

export default async function SubmitFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const form = await getFormById(id);
  if (!form) return <FormNotFound />;

  return (
    <div className="">
      <div className="h-35 bg-violet-400 relative">
       
      </div>
      <div className="max-w-2xl mx-auto py-16 relative px-4">
         <div className="absolute top-0 -translate-y-1/2 w-18 h-18 rounded-full bg-amber-50 overflow-hidden justify-center items-center">
        <img className="w-full h-auto" src={'https://storage.tally.so/6b855bc2-606f-4979-8171-5eb7e7fecfe3/3165cbae8f565eddcd80dc7df3126ec1.png'}  />
        </div>
        <SubmitForm form={form} />
      </div>
    </div>
  );
}
