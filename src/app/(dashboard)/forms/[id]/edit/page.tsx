"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormStatusBadge } from "@/components/layout/FormStatusBadge";

// ---------------------------------------------------------------------------
// Types (same names as the Prisma schema)
// ---------------------------------------------------------------------------

type FormStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

type QuestionType =
  | "TEXT"
  | "TEXTAREA"
  | "EMAIL"
  | "NUMBER"
  | "DATE"
  | "SELECT"
  | "RADIO"
  | "CHECKBOX"
  | "FILE";

type Question = {
  id: string;
  type: QuestionType;
  label: string;
  required: boolean;
  options: string[]; // only used by SELECT, RADIO and CHECKBOX
};

// Labels shown in the "type" dropdown
const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: "TEXT", label: "Short text" },
  { value: "TEXTAREA", label: "Long text" },
  { value: "EMAIL", label: "Email" },
  { value: "NUMBER", label: "Number" },
  { value: "DATE", label: "Date" },
  { value: "SELECT", label: "Dropdown" },
  { value: "RADIO", label: "Single choice" },
  { value: "CHECKBOX", label: "Multiple choice" },
  { value: "FILE", label: "File upload" },
];

// These types need a list of options
const CHOICE_TYPES: QuestionType[] = ["SELECT", "RADIO", "CHECKBOX"];

// ---------------------------------------------------------------------------
// Dummy data (will come from the database later)
// ---------------------------------------------------------------------------

const DUMMY_QUESTIONS: Question[] = [
  { id: "q1", type: "TEXT", label: "Full name", required: true, options: [] },
  { id: "q2", type: "EMAIL", label: "Email address", required: true, options: [] },
  { id: "q3", type: "RADIO", label: "Which session will you attend?", required: false, options: ["Morning", "Afternoon"] },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function EditFormPage() {
  const [title, setTitle] = useState("Event Registration");
  const [description, setDescription] = useState("Sign up for our next event.");
  const [status, setStatus] = useState<FormStatus>("DRAFT");
  const [questions, setQuestions] = useState<Question[]>(DUMMY_QUESTIONS);

  // --- Question actions (only change local state for now) ------------------

  function addQuestion() {
    const newQuestion: Question = {
      id: String(Date.now()),
      type: "TEXT",
      label: "",
      required: false,
      options: [],
    };
    setQuestions([...questions, newQuestion]);
  }

  // Replace one question with an updated copy
  function updateQuestion(updated: Question) {
    setQuestions(questions.map((q) => (q.id === updated.id ? updated : q)));
  }

  function deleteQuestion(id: string) {
    setQuestions(questions.filter((q) => q.id !== id));
  }

  // direction = -1 (move up) or +1 (move down)
  function moveQuestion(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;

    const copy = [...questions];
    [copy[index], copy[target]] = [copy[target], copy[index]]; // swap
    setQuestions(copy);
  }

  function save() {
    // Later: send title, description and questions to a server action
    alert("Saved (not really — dummy data for now)");
  }

  // --- UI ------------------------------------------------------------------

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Top bar: back link + status + buttons */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/forms"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Forms
        </Link>

        <div className="flex items-center gap-2">
          <FormStatusBadge status={status} />
          <Button variant="outline" onClick={save}>
            Save
          </Button>
          {status === "PUBLISHED" ? (
            <Button variant="outline" onClick={() => setStatus("CLOSED")}>
              Close form
            </Button>
          ) : (
            <Button onClick={() => setStatus("PUBLISHED")}>Publish</Button>
          )}
        </div>
      </div>

      {/* Form title + description */}
      <div className="space-y-2 rounded-lg border p-5">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Form title"
          className="h-auto border-none px-0 text-2xl font-semibold shadow-none md:text-2xl focus-visible:ring-0"
        />
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          className="min-h-0 resize-none border-none px-0 shadow-none focus-visible:ring-0"
        />
      </div>

      {/* Questions */}
      {questions.map((question, index) => (
        <QuestionCard
          key={question.id}
          question={question}
          number={index + 1}
          isFirst={index === 0}
          isLast={index === questions.length - 1}
          onChange={updateQuestion}
          onDelete={() => deleteQuestion(question.id)}
          onMoveUp={() => moveQuestion(index, -1)}
          onMoveDown={() => moveQuestion(index, 1)}
        />
      ))}

      {questions.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No questions yet. Add your first one below.
        </p>
      )}

      <Button variant="outline" className="w-full border-dashed" onClick={addQuestion}>
        <Plus className="size-4" />
        Add question
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// One question card
// ---------------------------------------------------------------------------

function QuestionCard({
  question,
  number,
  isFirst,
  isLast,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  question: Question;
  number: number;
  isFirst: boolean;
  isLast: boolean;
  onChange: (question: Question) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const hasOptions = CHOICE_TYPES.includes(question.type);

  // When switching to a choice type, start with one empty option
  function changeType(type: QuestionType) {
    const needsOptions = CHOICE_TYPES.includes(type);
    const options = needsOptions && question.options.length === 0 ? ["Option 1"] : question.options;
    onChange({ ...question, type, options });
  }

  return (
    <div className="space-y-4 rounded-lg border p-5">
      {/* Row 1: number + label + type */}
      <div className="flex gap-3">
        <span className="pt-2 text-sm text-muted-foreground">{number}.</span>

        <Input
          value={question.label}
          onChange={(e) => onChange({ ...question, label: e.target.value })}
          placeholder="Question"
          className="flex-1"
        />

        <Select value={question.type} onValueChange={(value) => changeType(value as QuestionType)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {QUESTION_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Row 2: options (only for choice questions) */}
      {hasOptions && (
        <OptionsEditor
          options={question.options}
          onChange={(options) => onChange({ ...question, options })}
        />
      )}

      {/* Row 3: required switch + move / delete buttons */}
      <div className="flex items-center justify-between border-t pt-3">
        <div className="flex items-center gap-2">
          <Switch
            id={`required-${question.id}`}
            checked={question.required}
            onCheckedChange={(checked) => onChange({ ...question, required: checked })}
          />
          <Label htmlFor={`required-${question.id}`}>Required</Label>
        </div>

        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={onMoveUp} disabled={isFirst} aria-label="Move up">
            <ArrowUp className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onMoveDown} disabled={isLast} aria-label="Move down">
            <ArrowDown className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onDelete} aria-label="Delete question">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// List of options for SELECT / RADIO / CHECKBOX questions
// ---------------------------------------------------------------------------

function OptionsEditor({
  options,
  onChange,
}: {
  options: string[];
  onChange: (options: string[]) => void;
}) {
  function updateOption(index: number, value: string) {
    onChange(options.map((option, i) => (i === index ? value : option)));
  }

  function removeOption(index: number) {
    onChange(options.filter((_, i) => i !== index));
  }

  function addOption() {
    onChange([...options, `Option ${options.length + 1}`]);
  }

  return (
    <div className="space-y-2 pl-6">
      {options.map((option, index) => (
        <div key={index} className="flex items-center gap-2">
          <span className="size-3 shrink-0 rounded-full border" />
          <Input value={option} onChange={(e) => updateOption(index, e.target.value)} />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeOption(index)}
            disabled={options.length === 1}
            aria-label="Remove option"
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      <Button variant="ghost" size="sm" onClick={addOption}>
        <Plus className="size-4" />
        Add option
      </Button>
    </div>
  );
}
