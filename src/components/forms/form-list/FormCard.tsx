import type { FormItem } from "@/types/forms.types";
import { FormStatus } from "@/generated/prisma/enums";
import { deleteForm, getFormById, updateFormStatus } from "@/server/actions/form.actions";
import { cn, downloadFile, timeAgo } from "@/lib/utils";
import {
  ArrowUp,
  CircleX,
  Ellipsis,
  Link as LinkIcon,
  Pen,
  PenBoxIcon,
  Share,
  Trash,
} from "lucide-react";
import { JSX, useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useConfirm } from "@/components/ui-custom/ConfirmationModal";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CopyButton from "@/components/ui-custom/CopyButton";

const FormCard = ({
  form,
  orgId,
  isAdmin,
}: {
  form: FormItem;
  orgId: string;
  isAdmin: boolean; // authors only get Export and Copy link
}): JSX.Element => {
  const [isPending, setIsPending] = useState(false);

  const { ConfirmationDialog, confirmAction } = useConfirm({
    text: "Are you sure to delete this form?",
  });

  const handleDelete = async (id: string) => {
    if (!(await confirmAction())) return;
    setIsPending(true);
    const ok = await deleteForm(id);
    if (!ok) toast.error("Could not delete the form");
    setIsPending(false);
  };

  const handleUpdateStatus = async (newStatus: FormStatus) => {
    setIsPending(true);
    const ok = await updateFormStatus(form.id, newStatus);
    // Publishing fails when the form has no questions
    if (!ok)
      toast.error(
        newStatus === "PUBLISHED"
          ? "Add at least one question before publishing"
          : "Could not update the form",
      );
    setIsPending(false);
  };

  const handleExport = async () => {
    const formWidthQuestion = await getFormById(form.id);
    if (!formWidthQuestion) {
      toast.error("Can not export this form");
      return;
    }
    const exportedJson = JSON.stringify({
      title: form.title,
      questions: formWidthQuestion.questions.map((question) => ({
        label: question.label,
        type: question.type,
        required: question.required,
        placeholder: question.placeholder ?? "",
        options: question.options.map((option) => option.label),
      })),
    });
    downloadFile({
      data: exportedJson,
      fileName: `${form.title || "form"}-${form.id}.json`,
      mimeType: "application/json",
    });
  };

  const age = timeAgo(new Date(form.updatedAt));

  const statusText =
    form.status === "DRAFT" ? (
      <span>Draft</span>
    ) : form.status === "CLOSED" ? (
      <span>Closed</span>
    ) : form.responses > 0 ? (
      `${form.responses} ${form.responses === 1 ? "submission" : "submissions"}`
    ) : (
      "No completed submissions yet"
    );

  const STATUS_ACTION: Record<
    FormStatus,
    { label: string; next: FormStatus; action: JSX.Element }
  > = {
    DRAFT: {
      label: "Publish",
      next: "PUBLISHED",
      action: <></>,
    },
    PUBLISHED: {
      label: "Close form",
      next: "CLOSED",
      action: (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={"ghost"}
              size="icon"
              onClick={() => handleUpdateStatus("CLOSED")}
            >
              <CircleX />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Close form</TooltipContent>
        </Tooltip>
      ),
    },
    CLOSED: {
      label: "Republish",
      next: "PUBLISHED",
      action: (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={"ghost"}
              size="icon"
              onClick={() => handleUpdateStatus("PUBLISHED")}
            >
              <ArrowUp />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Republish form</TooltipContent>
        </Tooltip>
      ),
    },
  };

  const router = useRouter();

  return (
    <>
      {ConfirmationDialog}
      <div
        className={cn(
          "group flex items-center justify-between gap-4 rounded-lg border bg-background px-4 py-3.5 h-12 transition-colors hover:bg-accent",
          isPending && "pointer-events-none opacity-30",
        )}
      >
        <span className="min-w-0 truncate text-[15px] font-medium text-foreground">
          <Link href={`/organizations/${orgId}/forms/${form.id}/submissions`}>
            {form.title || "Untitled"}
          </Link>
        </span>
        <div className="ml-auto hidden md:block">
          <div className="gap-1 items-center text-muted-foreground hidden group-hover:flex group-focus-within:flex">
            {isAdmin && (
              <>
                <Button
                  variant={"ghost"}
                  onClick={() =>
                    router.push(`/organizations/${orgId}/forms/${form.id}/edit`)
                  }
                >
                  <PenBoxIcon /> Edit
                </Button>
                {STATUS_ACTION[form.status].action}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={"ghost"}
                      size="icon"
                      onClick={() => handleDelete(form.id)}
                    >
                      <Trash />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete form</TooltipContent>
                </Tooltip>
              </>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant={"ghost"} size="icon" onClick={handleExport}>
                  <Share />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export form as JSON</TooltipContent>
            </Tooltip>
            {form.status === "PUBLISHED" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <CopyButton
                      icon={<LinkIcon />}
                      textToCopy={`${process.env.NEXT_PUBLIC_URL}/f/${form.id}`}
                    />
                  </span>
                </TooltipTrigger>
                <TooltipContent>Copy Link</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <div className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground md:group-hover:hidden">
            <span className={cn("font-medium text-muted-foreground")}>
              {statusText}
            </span>
            <span>·</span>
            <span>{age}</span>
          </div>

          <div className="block md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="ml-2 -mr-1 flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
                >
                  <Ellipsis className="size-4" />
                  <span className="sr-only">More actions</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {isAdmin && (
                  <>
                    <DropdownMenuItem
                      className="gap-2"
                      onClick={() =>
                        router.push(
                          `/organizations/${orgId}/forms/${form.id}/edit`,
                        )
                      }
                    >
                      <Pen className="size-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="gap-2"
                      onClick={() =>
                        handleUpdateStatus(STATUS_ACTION[form.status].next)
                      }
                    >
                      {form.status === "PUBLISHED" ? (
                        <CircleX className="size-4" />
                      ) : (
                        <ArrowUp className="size-4" />
                      )}
                      {STATUS_ACTION[form.status].label}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="gap-2 text-destructive focus:text-destructive"
                      onClick={() => handleDelete(form.id)}
                    >
                      <Trash className="size-4" /> Delete
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem className="gap-2" onClick={handleExport}>
                  <Share className="size-4" /> Export JSON
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </>
  );
};

export default FormCard;
