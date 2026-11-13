
import FormsList from "@/components/forms/FormList";
import { FormItem, getFormsByOrg } from "@/server/actions/form.actions";


// we should have a helper to get the active organization
const forms: FormItem[] = await getFormsByOrg('1');


export default function FormsPage() {
  return <FormsList forms={forms} ></FormsList>
}
