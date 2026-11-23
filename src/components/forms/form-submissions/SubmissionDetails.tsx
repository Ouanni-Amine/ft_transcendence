import { useConfirm } from "@/components/ui-custom/ConfirmationModal";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { QuestionType } from "@/generated/prisma/enums";
import { cn, showAnswer } from "@/lib/utils";
import { deleteSubmission } from "@/server/actions/form.actions";
import { FormResponse } from "@/types/forms.types";
import { ArrowLeft, Trash } from "lucide-react";
import { JSX, useState } from "react";
import { toast } from "sonner";
import { TYPE_INFO } from "../edit-form/QuestionTypeSelector";
import { Spinner } from "@/components/ui/spinner";
import { getIcon } from "@/lib/clientUtils";

export const SubmissionDetails = ({
  form,
  questions,
  answers,
  setAnswers,
  setDeleted,
  canDelete,
}: {
  canDelete: boolean;
  setAnswers: (a: FormResponse["submissions"][number] | null) => void;
  form: FormResponse;
  questions: FormResponse["questions"];
  answers: FormResponse["submissions"][number] | null | undefined;
  setDeleted: (id: string | null) => void;
}) => {
  const { confirmAction, ConfirmationDialog } = useConfirm({
    text: "Are you sure you want to delete this submission?",
  });

  const [deleting, setDeleting] = useState(false);

  const answersStrings = questions.map((question) => {
    const answer = answers?.answers.find(
      (answer) => answer.questionId === question.id,
    );
    return showAnswer(answer);
  });

  const handleDelete = async () => {
    const ok = await confirmAction();
    if (ok) {
      const id = answers?.id;
      if (!id) return;
      setDeleted(id);
      setDeleting(true);
      const res = await deleteSubmission(id);
      if (!res) toast.error("Can not delete this submission");
      setAnswers(null);
      setDeleted(null);
      setDeleting(false);
    }
  };

  return (
    <Drawer
      direction="right"
      open={answers !== null}
      onOpenChange={(v) => {
        if (!v) setAnswers(null);
      }}
    >
      {ConfirmationDialog}
      <DrawerContent className="rounded-none data-[vaul-drawer-direction=right]:rounded-none">
        <DrawerHeader className="border-b">
          <div className="flex items-center gap-2">
            <DrawerClose asChild>
              <Button variant="ghost" size="icon-sm">
                <ArrowLeft />
              </Button>
            </DrawerClose>
            <div className="min-w-0 text-left">
              <DrawerTitle className="truncate">
                {form.title || "Untitled"}
              </DrawerTitle>
              <DrawerDescription>Submission details</DrawerDescription>
            </div>
          </div>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4">
          <dl className="divide-y">
            {questions.map((question, index) => {
              const empty = answersStrings[index] === "—";
              return (
                <div key={question.id} className="flex flex-col gap-1.5 py-4">
                  <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                    {getIcon(question.type)}
                    <span className="truncate">{question.label}</span>
                    {question.deletedAt && (
                      <span className="text-xs">(Deleted)</span>
                    )}
                  </dt>
                  <dd
                    className={cn(
                      "wrap-break-word",
                      empty ? "text-muted-foreground" : "font-medium",
                    )}
                  >
                    {answersStrings[index]}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        <DrawerFooter className="flex-row justify-between border-t">
          {canDelete ? (
            <Button
              onClick={handleDelete}
              variant="ghost"
              disabled={deleting}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              {deleting ? <Spinner /> : <Trash />} Delete
            </Button>
          ) : (
            <span />
          )}
          <DrawerClose asChild>
            <Button variant="outline">Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};
