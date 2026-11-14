import EditForm from "@/components/forms/EditForm";
import FormNotFound from "@/components/forms/FormNotFound";
import { getFormById } from "@/server/actions/form.actions";


export default async function EditFormPage({params} : {
  params: Promise<{ organizationId: string; id: string }>
}) {
  
  const {id} = await params;
  if (!id) return <FormNotFound/>
  const form = await getFormById(id as string);
  console.log(id, " ", form)
  if (!form) return <FormNotFound/>
  return <EditForm form={form} />
}
