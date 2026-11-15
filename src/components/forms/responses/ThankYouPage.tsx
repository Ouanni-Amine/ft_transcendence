import Link from "next/link";
import { Button } from "../../ui/button";

export const ThankYou = ({ formId }: { formId?: string }) => {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl  bg-background px-6 py-14 text-center">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Thank you!</h1>
        <p className="text-muted-foreground">Your response was recorded.</p>
      </div>

      {/* Only show the button when we know which form to go back to */}
      {formId && (
        <Button asChild variant="outline" className="mt-2 h-10">
          <Link href={`/f/${formId}`}>Submit another response</Link>
        </Button>
      )}
    </div>
  );
};
