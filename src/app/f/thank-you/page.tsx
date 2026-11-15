import { ThankYou } from "@/components/forms/responses/ThankYouPage";

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ formId?: string }>;
}) {
  const { formId } = await searchParams;

  return <ThankYou formId={formId} />;
}
