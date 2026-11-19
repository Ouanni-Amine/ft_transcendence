import { iconClass } from "@/components/forms/edit-form/QuestionCard";
import { TYPE_INFO } from "@/components/forms/edit-form/QuestionTypeSelector";
import { InputCustom } from "@/components/ui-custom/InputCustom";
import { Button } from "@/components/ui/button";
import { cn, timeAgo } from "@/lib/utils";
import { FormResponse } from "@/server/actions/form.actions";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  Calendar,
  Download,
  Search,
} from "lucide-react";
import React, { JSX, useState, useTransition } from "react";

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

const showAnswer = (answer?: Answer) => {
  if (!answer) return "—";
  if (answer.valueJson) return (answer.valueJson as string[]).join(", ");
  if (answer.valueNumber !== null) return answer.valueNumber; // keeps 0
  return answer.value || "—";
};

const getIcon = (type: QuestionType): JSX.Element => {
  const Icon = TYPE_INFO[type].icon;
  return <Icon className="size-4 shrink-0 text-muted-foreground" />;
};

export const SubmissionsTab = ({
  form,
  visits,
}: {
  form: FormResponse;
  visits: number;
}) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState("");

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

  const rate =
    visits > 0 ? Math.min(100, Math.round((form.total / visits) * 100)) : 0;

  return (
    <section className={cn("space-y-6 min-w-0", filtering && "opacity-50")}>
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
                <ArrowUpWideNarrow /> <span className="hidden md:flex">Latest</span>
              </>
            ) : (
              <>
                <ArrowDownWideNarrow /> <span className="hidden md:flex">Oldest</span>
              </>
            )}
          </Button>
          <Button variant={"outline"}>
            <Download />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="-mx-5 md:-mx-8 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="font-bold">
              <TableHead className="py-4 border-r font-semibold">
                {" "}
                <span className="flex items-center gap-2">
                  <Calendar className="size-4 shrink-0 text-muted-foreground" />
                  Submited
                </span>
              </TableHead>
              {form.questions.map((question) => (
                <TableHead key={question.id} className="border-r font-semibold">
                  <span className="flex items-center gap-2">
                    {getIcon(question.type)} {question.label}
                  </span>
                  {question.deletedAt ? "(Deleted)" : ""}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubmissions.map((submission) => (
              <TableRow key={submission.id} className="cursor-pointer">
                <TableCell className="border-r">
                  {timeAgo(submission.submittedAt)} ago
                </TableCell>
                {form.questions.map((question, index) => {
                  const answer = submission.answers.find(
                    (a) => a.questionId === question.id,
                  );
                  return (
                    <TableCell
                      className="py-4 border-r"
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
