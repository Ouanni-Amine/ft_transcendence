import { FormStatus } from "@/generated/prisma/enums";
import {
  deleteForm,
  FormItem,
  updateFormStatus,
} from "@/server/actions/form.actions";
import { cn, getDiffDate, shortAge } from "@/lib/utils";
import {
  ArrowUp,
  Check,
  CircleX,
  Ellipsis,
  Link,
  Pen,
  PenBoxIcon,
  Trash,
} from "lucide-react";
import { JSX, useEffect, useState } from "react";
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

const FormCard = ({
  form,
  orgId,
}: {
  form: FormItem;
  orgId: string;
}): JSX.Element => {
  const [isPending, setIsPending] = useState(false);

  const { ConfirmationDialog, confirmAction } = useConfirm({
    text: "Are you sure to delete this form?",
  });

  const handleDelete = async (id: string) => {
    setIsPending(true);
    const confirmation = await confirmAction();
    if (confirmation) {
      const ok = await deleteForm(id);
      if (!ok) {
        toast.error("Could not delete the form");
      }
    }
    setIsPending(false);
  };

  const handleUpdateStatus = async (newStatus: FormStatus) => {
    setIsPending(true);
    await updateFormStatus(form.id, newStatus);
    setIsPending(false);
  };

  const age = shortAge(getDiffDate(new Date(), new Date(form.updatedAt)));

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
          <TooltipContent>Publish form</TooltipContent>
        </Tooltip>
      ),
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

  const [copied, setCopied] = useState(false);
  const router = useRouter();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${process.env.NEXT_PUBLIC_URL}/f/${form.id}`,
      );
    } catch {
      toast.error("An error was acccured");
    }
    setCopied(true);
  };

  useEffect(() => {
    if (copied) {
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    }
  }, [copied]);

  return (
    <>
      {ConfirmationDialog}
      <div
        className={cn(
          "group flex items-center justify-between gap-4 rounded-lg border bg-background px-4 py-3.5 h-12 transition-colors hover:bg-accent",
          isPending && "pointer-events-none opacity-30",
        )}
      >
        <span className="truncate text-[15px] font-medium text-foreground">
          {form.title || "Untitled"}
        </span>
        <div className="ml-auto hidden md:block">
          <div className="gap-1 items-center text-muted-foreground hidden group-hover:flex group-focus-within:flex">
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
            {form.status === "PUBLISHED" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant={"ghost"} size="icon" onClick={handleCopy}>
                    {copied ? <Check /> : <Link />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {copied ? "Copied!" : "Copy link"}
                </TooltipContent>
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
                <DropdownMenuItem className="gap-2">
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
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </>
  );
};

export default FormCard;
