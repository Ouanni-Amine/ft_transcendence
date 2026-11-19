"use client";

// DESIGN MOCKUP ONLY — fake data, no server calls.
// Open: /organizations/<id>/forms/design.submissions
// Delete this folder once the real responses page is built.

import { useState } from "react";
import {
  ArrowDownWideNarrow,
  ChevronLeft,
  Download,
  Ellipsis,
  Eye,
  Link,
  Search,
  Trash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// ---------- Fake data ----------

type Question = {
  id: string;
  label: string;
  type: "TEXT" | "EMAIL" | "NUMBER" | "RADIO" | "CHECKBOX";
  deleted?: boolean;
};

const questions: Question[] = [
  { id: "q1", label: "Full name", type: "TEXT" },
  { id: "q2", label: "Email", type: "EMAIL" },
  { id: "q3", label: "Team size", type: "NUMBER" },
  { id: "q4", label: "Favorite lunch", type: "RADIO" },
  { id: "q5", label: "Dietary needs", type: "CHECKBOX" },
  { id: "q6", label: "Old question", type: "TEXT", deleted: true },
];

type Submission = {
  id: string;
  submittedAt: string;
  answers: Record<string, string | number | string[] | undefined>;
};

const submissions: Submission[] = [
  {
    id: "s1",
    submittedAt: "2 min ago",
    answers: {
      q1: "Sara Benali",
      q2: "sara@team.io",
      q3: 6,
      q4: "Pizza",
      q5: ["Vegetarian"],
    },
  },
  {
    id: "s2",
    submittedAt: "1 h ago",
    answers: {
      q1: "Youssef Amrani",
      q2: "youssef@team.io",
      q3: 12,
      q4: "Tacos",
      q5: ["Halal", "No nuts"],
    },
  },
  {
    id: "s3",
    submittedAt: "Yesterday",
    answers: { q1: "Lina Haddad", q2: "lina@team.io", q4: "Sushi" },
  },
  {
    id: "s4",
    submittedAt: "Nov 15",
    answers: {
      q1: "Omar K.",
      q2: "omar@team.io",
      q3: 3,
      q4: "Pizza",
      q5: ["Vegan", "Gluten free", "No nuts"],
    },
  },
  {
    id: "s5",
    submittedAt: "Nov 12",
    answers: { q1: "Anonymous", q6: "This answer belongs to a deleted question" },
  },
];

// ---------- Small pieces ----------

const Empty = () => <span className="text-muted-foreground/50">—</span>;

// One cell: how each answer type is shown
const AnswerCell = ({
  value,
}: {
  value: string | number | string[] | undefined;
}) => {
  if (value === undefined || value === "") return <Empty />;

  if (Array.isArray(value))
    return (
      <div className="flex flex-wrap gap-1">
        {value.slice(0, 2).map((v) => (
          <span
            key={v}
            className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-foreground"
          >
            {v}
          </span>
        ))}
        {value.length > 2 && (
          <span className="px-1 text-xs text-muted-foreground">
            +{value.length - 2}
          </span>
        )}
      </div>
    );

  if (typeof value === "number")
    return <span className="tabular-nums">{value}</span>;

  return <span className="block max-w-56 truncate">{value}</span>;
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-1 rounded-lg border px-4 py-3">
    <span className="text-muted-foreground">{label}</span>
    <span className="text-xl font-semibold tabular-nums">{value}</span>
  </div>
);

// ---------- Page ----------

export default function SubmissionsDesign() {
  const [open, setOpen] = useState<Submission | null>(null);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <Button variant="ghost" size="sm" className="w-fit -ml-2.5 text-muted-foreground">
          <ChevronLeft /> Forms
        </Button>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold">Team Lunch Survey</h1>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="size-1.5 rounded-full bg-green-500" />
              Published
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost">
              <Link /> Copy link
            </Button>
            <Button variant="ghost">
              <Eye /> Preview
            </Button>
          </div>
        </div>

        {/* Tabs: Submissions | Insights */}
        <div className="flex gap-5 border-b">
          {["Submissions", "Insights"].map((tab, i) => (
            <button
              key={tab}
              type="button"
              className={cn(
                "-mb-px border-b-2 pb-2 font-medium",
                i === 0
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {tab}
              {i === 0 && (
                <span className="ml-1.5 text-muted-foreground">22</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Quick numbers */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Submissions" value="22" />
        <Stat label="Last 7 days" value="9" />
        <Stat label="Completion" value="86%" />
        <Stat label="Last submission" value="2 min" />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <InputGroup className="max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput placeholder="Search answers..." />
        </InputGroup>
        <div className="flex items-center gap-1">
          <Button variant="ghost">
            <ArrowDownWideNarrow /> Newest
          </Button>
          <Button variant="outline">
            <Download /> Export CSV
          </Button>
        </div>
      </div>

      {/* Table: scrolls sideways when there are many questions */}
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="sticky left-0 w-32 bg-muted/40 text-muted-foreground">
                Submitted
              </TableHead>
              {questions.map((q) => (
                <TableHead key={q.id} className="min-w-40 text-muted-foreground">
                  <span className={cn(q.deleted && "line-through opacity-60")}>
                    {q.label}
                  </span>
                  {q.deleted && (
                    <span className="ml-1.5 text-xs font-normal">(deleted)</span>
                  )}
                </TableHead>
              ))}
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {submissions.map((s) => (
              <TableRow
                key={s.id}
                className="group cursor-pointer"
                onClick={() => setOpen(s)}
              >
                <TableCell className="sticky left-0 bg-background text-muted-foreground group-hover:bg-muted/50">
                  {s.submittedAt}
                </TableCell>
                {questions.map((q) => (
                  <TableCell key={q.id}>
                    <AnswerCell value={s.answers[q.id]} />
                  </TableCell>
                ))}
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100"
                      >
                        <Ellipsis />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setOpen(s)}>
                        <Eye /> View
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive">
                        <Trash /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-muted-foreground">
        <span>Showing 1–5 of 22</span>
        <div className="flex gap-1">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </div>
      </div>

      {/* Empty state (how it looks with 0 submissions) */}
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-14 text-center">
        <span className="font-semibold">No submissions yet</span>
        <span className="max-w-xs text-muted-foreground">
          Share your form link — new submissions will show up here.
        </span>
        <Button variant="outline" size="sm" className="mt-2">
          <Link /> Copy form link
        </Button>
      </div>

      {/* One submission, opened from a row */}
      <Sheet open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Submission</SheetTitle>
            <SheetDescription>{open?.submittedAt}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-5 overflow-y-auto px-4 pb-6">
            {questions.map((q) => {
              const value = open?.answers[q.id];
              return (
                <div key={q.id} className="flex flex-col gap-1.5">
                  <span className="text-muted-foreground">
                    {q.label}
                    {q.deleted && " (deleted)"}
                  </span>
                  <div className="text-[15px]">
                    {Array.isArray(value) ? (
                      <div className="flex flex-wrap gap-1">
                        {value.map((v) => (
                          <span key={v} className="rounded-md bg-muted px-2 py-0.5 text-sm">
                            {v}
                          </span>
                        ))}
                      </div>
                    ) : value === undefined ? (
                      <Empty />
                    ) : (
                      String(value)
                    )}
                  </div>
                </div>
              );
            })}
            <Button variant="ghost" className="mt-2 w-fit text-destructive hover:text-destructive">
              <Trash /> Delete submission
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
