import type { FormResponse } from "@/types/forms.types";
import { iconClass } from "@/components/forms/edit-form/QuestionCard";
import { InputCustom } from "@/components/ui-custom/InputCustom";
import { Button } from "@/components/ui/button";
import { cn, showAnswer, timeAgo } from "@/lib/utils";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  Calendar,
  Download,
  Search,
  SquareCheckBig,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SubmissionDetails } from "@/components/forms/form-submissions/SubmissionDetails";
import { StatCard } from "@/components/forms/form-submissions/StatCard";
import { getIcon } from "@/lib/clientUtils";
import { useSubmission } from "@/hooks/useSubmission";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const SubmissionsTab = ({
  form,
  visits,
  canDelete,
}: {
  form: FormResponse;
  visits: number;
  canDelete: boolean;
}) => {
  const {
    search,
    setSearch,
    activeSubmission,
    filteredSubmissions,
    filtering,
    setDeletedId,
    setActiveSubmission,
    rate,
    dateFilter,
    setDateFilter,
    handleRowClick,
    handleExport,
    updateUrl,
    deletedId,
    selecting,
    selectedIds,
    allSelected,
    selectAll,
    setSelctedIds,
    setSelecting,
  } = useSubmission({ form, visits });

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
        <div className="flex flex-1 min-w-0 gap-2 items-center">
          <InputCustom
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            placeholder="Search answers..."
            iconUsed={<Search className={iconClass} />}
          />
          <Button
            variant={"secondary"}
            onClick={() => setSelecting((prev) => !prev)}
          >
            {" "}
            <SquareCheckBig />
            Select{" "}
          </Button>
        </div>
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                disabled={selecting && !Object.values(selectedIds).some(Boolean)}
              >
                <Download className="mr-2 h-4 w-4" />
                Export {selecting && "selected"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport("csv")}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("json")}>
                Export as JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="-mx-5 md:-mx-8">
        <Table containerClassName="overflow-visible">
          <TableHeader className="sticky top-0 z-10 bg-background">
            <TableRow className="font-bold">
              {selecting && (
                <TableHead className="w-14 py-4 pl-5 md:pl-8 pr-4 [&:has([role=checkbox])]:pr-4 border-r font-semibold">
                  <span className="flex items-center justify-center">
                    <Checkbox
                      className="cursor-pointer"
                      checked={allSelected()}
                      onCheckedChange={(value) => selectAll(value === true)}
                    />
                  </span>
                </TableHead>
              )}
              <TableHead
                className={cn(
                  "py-4 border-r font-semibold",
                  "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8",
                )}
              >
                <span className="flex items-center gap-2">
                  <Calendar className="size-4 shrink-0 text-muted-foreground" />
                  Submitted
                </span>
              </TableHead>

              {form.questions.map((question) => (
                <TableHead
                  key={question.id}
                  className={cn(
                    "border-r font-semibold",
                    "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8",
                  )}
                >
                  <span className="flex max-w-60 items-center gap-2">
                    {getIcon(question.type)}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="truncate">{question.label}</span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-80 whitespace-normal">
                        {question.label}
                      </TooltipContent>
                    </Tooltip>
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
                  if (!selecting) handleRowClick(submission);
                  else
                    setSelctedIds((prev) => ({
                      ...prev,
                      [submission.id]: !prev[submission.id],
                    }));
                }}
              >
                {selecting && (
                  <TableCell className="w-14 pl-5 md:pl-8 pr-4 [&:has([role=checkbox])]:pr-4 border-r">
                    <span className="flex items-center justify-center">
                      <Checkbox
                        checked={selectedIds[submission.id]}
                        className="cursor-pointer"
                      />
                    </span>
                  </TableCell>
                )}
                <TableCell
                  className={cn(
                    "border-r",
                    !selecting &&
                      "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8",
                  )}
                >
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
                        "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8",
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
