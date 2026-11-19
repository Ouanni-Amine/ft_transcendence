import { iconClass } from "@/components/forms/edit-form/QuestionCard";
import { InputCustom } from "@/components/ui-custom/InputCustom";
import { Button } from "@/components/ui/button";
import { cn, timeAgo } from "@/lib/utils";
import { FormResponse } from "@/server/actions/form.actions";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  Check,
  Download,
  Search,
  X,
} from "lucide-react";
import React, { useState, useTransition } from "react";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Answer } from "@/generated/prisma/client";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";

const StatCard = ({ title, value }: { title: string; value: string }) => {
  return (
    <div className="flex p-4 flex-col gap-0.5 border rounded-lg w-full">
      <span className="text-muted-foreground font-medium">{title}</span>
      <span className="font-bold text-lg">{value}</span>
    </div>
  );
};

const showAnswer = (answer?: Answer) => {
  if (!answer) return "—";
  if (answer.valueJson) return (answer.valueJson as string[]).join(", ");
  if (answer.valueNumber !== null) return answer.valueNumber; // keeps 0
  return answer.value || "—";
};

export const SubmissionsTab = ({ form }: { form: FormResponse }) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeQuestionIds, setAciveQuestions] = useState<
    Record<string, boolean>
  >(Object.fromEntries(form.questions.map((q) => [q.id, true])));
  const [search, setSearch] = useState("");

  const activeQuestions = form.questions.filter(
    (question) => activeQuestionIds[question.id],
  );
  const filterDate = searchParams.get("date");

  const initialDate: "asc" | "desc" = filterDate === "asc" ? "asc" : "desc";
  const [dateFilter, setDateFilter] = useState<"desc" | "asc">(initialDate);

  const [filtering, startTranition] = useTransition();
  const pathname = usePathname();

  const query = search.trim().toLowerCase();

  // Keep a submission if at least one of its answers contains the search text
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

    startTranition(() => {
      router.push(pathname + "?" + params.toString());
    });
  };

  return (
    <section className={cn("space-y-6", filtering && "opacity-50")}>
      <div className="flex flex-row gap-2 w-full">
        <StatCard value={String(form.total)} title="Submissions" />
        <StatCard value={String(form.last7days)} title="Last 7 days" />
        <StatCard value={"86%"} title="Completions" />
        <StatCard
          value={
            form.lastSubmission ? `${timeAgo(form.lastSubmission)} ago` : "—"
          }
          title="Last submission"
        />
      </div>

      <div className="flex items-center justify-between">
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
            onClick={() => {
              const next = dateFilter === "desc" ? "asc" : "desc";
              setDateFilter(next);
              updateUrl("date", next);
            }}
          >
            {dateFilter === "desc" ? (
              <>
                <ArrowUpWideNarrow /> Latest
              </>
            ) : (
              <>
                <ArrowDownWideNarrow /> Oldest
              </>
            )}
          </Button>
          <Button variant={"outline"}>
            <Download />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-sm text-muted-foreground">Columns</span>
        {form.questions.map((question) => {
          const active = activeQuestionIds[question.id];
          return (
            <button
              key={question.id}
              type="button"
              onClick={() =>
                setAciveQuestions({
                  ...activeQuestionIds,
                  [question.id]: !active,
                })
              }
              className={cn(
                "inline-flex h-7 max-w-48 items-center gap-1 rounded-full border px-3 text-sm transition-colors",
                active
                  ? "border-transparent bg-foreground text-background"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <span className="truncate">{question.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border overflow-hidden ">
        <Table>
          <TableHeader>
            <TableRow className="bg-accent/50">
              <TableHead className="py-4">Submitted</TableHead>
              {activeQuestions.map((question) => (
                <TableHead key={question.id}>
                  {question.label} {question.required ? "*" : ""}
                  {question.deletedAt ? "(Deleted)" : ""}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubmissions.map((submission) => (
              <TableRow key={submission.id} className="cursor-pointer">
                <TableCell>{timeAgo(submission.submittedAt)} ago</TableCell>
                {activeQuestions.map((question, index) => {
                  const answer = submission.answers.find(
                    (a) => a.questionId === question.id,
                  );
                  if (!answer)
                    return (
                      <TableCell className="py-4" key={index}>
                        —
                      </TableCell>
                    );
                  return (
                    <TableCell className="py-4" key={answer.id}>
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
