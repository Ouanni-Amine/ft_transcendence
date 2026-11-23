import type { FormResponse } from "@/types/forms.types";
import { iconClass } from "@/components/forms/edit-form/QuestionCard";
import { TYPE_INFO } from "@/components/forms/edit-form/QuestionTypeSelector";
import { InputCustom } from "@/components/ui-custom/InputCustom";
import { Button } from "@/components/ui/button";
import { cn, downloadFile, timeAgo } from "@/lib/utils";
import { deleteSubmission } from "@/server/actions/form.actions";
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowUpWideNarrow,
  Calendar,
  Download,
  Search,
  Trash,
} from "lucide-react";
import { JSX, useState, useTransition } from "react";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Answer, QuestionType } from "@/generated/prisma/client";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useConfirm } from "@/components/ui-custom/ConfirmationModal";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";

// First/last column get the page's side padding, because the table
// wrapper uses -mx-5 md:-mx-8 to stretch edge to edge
const EDGE = "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8";

const showAnswer = (answer?: Answer) => {
  if (!answer) return "—";
  if (answer.valueJson) return (answer.valueJson as string[]).join(", ");
  if (answer.valueNumber !== null) return answer.valueNumber; // keeps 0
  return answer.value || "—";
};

const SubmissionDetails = ({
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

const StatCard = ({
  title,
  value,
  className,
}: {
  title: string;
  value: string;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "flex p-2 md:p-4 flex-col gap-0.5 border rounded-sm md:rounded-md w-full",
        className,
      )}
    >
      <span className="text-muted-foreground font-medium">{title}</span>
      <span className="font-bold text-lg">{value}</span>
    </div>
  );
};

const getIcon = (type: QuestionType): JSX.Element => {
  const Icon = TYPE_INFO[type].icon;
  return <Icon className="size-4 shrink-0 text-muted-foreground" />;
};

export const SubmissionsTab = ({
  form,
  visits,
  canDelete,
}: {
  form: FormResponse;
  visits: number;
  canDelete: boolean;
}) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filterDate = searchParams.get("date");
  const submissionId = searchParams.get("submission");

  const initialSubmission = submissionId
    ? form.submissions.find((submission) => submission.id === submissionId)
    : null;

  const [activeSubmission, setActiveSubmission] = useState<
    FormResponse["submissions"][number] | null | undefined
  >(initialSubmission);

  const initialDate: "asc" | "desc" = filterDate === "asc" ? "asc" : "desc";
  const [dateFilter, setDateFilter] = useState<"desc" | "asc">(initialDate);

  const [filtering, startTransition] = useTransition();
  const pathname = usePathname();

  const [deletedId, setDeletedId] = useState<string | null>(null);

  const query = search.trim().toLowerCase();

  const filteredSubmissions = form.submissions.filter((submission) => {
    if (query === "") return true;
    return submission.answers.some((answer) => {
      const text =
        answer.value ??
        (answer.valueNumber !== null ? String(answer.valueNumber) : null) ??
        (answer.valueJson !== null ? String(answer.valueJson) : "");
      return text.toLowerCase().includes(query);
    });
  });

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "" || value === "ALL") params.delete(key);
    else params.set(key, value);

    if (key !== "page") params.delete("page");

    startTransition(() => {
      router.push(pathname + "?" + params.toString());
    });
  };

  const rate =
    visits > 0 ? Math.min(100, Math.round((form.total / visits) * 100)) : 0;

  const handleExport = () => {
    const submissions = form.submissions.map((submission) => {
      const answers: Record<string, string | number | string[] | null> = {};

      for (const question of form.questions) {
        const answer = submission.answers.find(
          (a) => a.questionId === question.id,
        );

        if (!answer) answers[question.label] = null;
        else if (answer.valueJson)
          answers[question.label] = answer.valueJson as string[];
        else if (answer.valueNumber !== null)
          answers[question.label] = answer.valueNumber;
        else answers[question.label] = answer.value;
      }

      return { submittedAt: submission.submittedAt, answers };
    });

    const data = {
      form: form.title,
      exportedAt: new Date(),
      total: submissions.length,
      submissions,
    };

    downloadFile({
      data: JSON.stringify(data, null, 2), // 2 = indent, so it's readable
      fileName: `submissions-${form.title}.json`,
      mimeType: "application/json",
    });
  };

  const handleRowClick = (submission: FormResponse["submissions"][number]) => {
    setActiveSubmission(submission);
    if (submissionId) updateUrl("submission", "");
  };

  return (
    <section className={cn("space-y-6 min-w-0", filtering && "opacity-50")}>
      <SubmissionDetails
        setDeleted={setDeletedId}
        canDelete={canDelete}
        setAnswers={setActiveSubmission}
        form={form}
        questions={form.questions}
        answers={activeSubmission}
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1 w-full">
        <StatCard value={String(form.total)} title="Submissions" />
        <StatCard value={String(form.last7days)} title="Last 7 days" />
        <StatCard value={`${String(rate)}%`} title="Completions" />
        <StatCard
          className="hidden md:flex"
          value={
            form.lastSubmission ? `${timeAgo(form.lastSubmission)} ago` : "—"
          }
          title="Last submission"
        />
        <StatCard value={String(visits)} title="Visits" />
      </div>

      <div className="flex  items-center justify-between gap-2">
        <InputCustom
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
          placeholder="Search answers..."
          iconUsed={<Search className={iconClass} />}
        />
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="bg-accent"
            onClick={() => {
              const next = dateFilter === "desc" ? "asc" : "desc";
              setDateFilter(next);
              updateUrl("date", next);
            }}
          >
            {dateFilter === "desc" ? (
              <>
                <ArrowUpWideNarrow />{" "}
                <span className="hidden md:flex">Latest</span>
              </>
            ) : (
              <>
                <ArrowDownWideNarrow />{" "}
                <span className="hidden md:flex">Oldest</span>
              </>
            )}
          </Button>
          <Button variant={"outline"} onClick={handleExport}>
            <Download />
            Export
          </Button>
        </div>
      </div>

      <div className="-mx-5 md:-mx-8 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="font-bold">
              <TableHead className={cn("py-4 border-r font-semibold", EDGE)}>
                <span className="flex items-center gap-2">
                  <Calendar className="size-4 shrink-0 text-muted-foreground" />
                  Submitted
                </span>
              </TableHead>
              {form.questions.map((question) => (
                <TableHead
                  key={question.id}
                  className={cn("border-r font-semibold", EDGE)}
                >
                  {/* Long titles are cut; the full title shows on hover */}
                  <span
                    className="flex max-w-60 items-center gap-2"
                    title={question.label}
                  >
                    {getIcon(question.type)}
                    <span className="truncate">{question.label}</span>
                    {question.deletedAt && (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        (Deleted)
                      </span>
                    )}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubmissions.map((submission) => (
              <TableRow
                key={submission.id}
                className={cn(
                  "cursor-pointer",
                  submission.id === deletedId && "opacity-15 blur-3xl",
                )}
                onClick={() => {
                  handleRowClick(submission);
                }}
              >
                <TableCell className={cn("border-r", EDGE)}>
                  {timeAgo(submission.submittedAt)} ago
                </TableCell>
                {form.questions.map((question, index) => {
                  const answer = submission.answers.find(
                    (a) => a.questionId === question.id,
                  );
                  return (
                    <TableCell
                      className={cn(
                        "py-4 border-r max-w-12 overflow-hidden truncate",
                        EDGE,
                      )}
                      key={answer ? answer.id : index}
                    >
                      {showAnswer(answer)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
};

export default SubmissionsTab;
