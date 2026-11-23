// =============================================================================
// QuestionCard  —  one question in the editor
//
// Layout:
//   [↑][↓][🗑][⋮]  Question label *        ← side buttons sit LEFT of the label
//   [error badge]                          ← only after a failed Save
//   [ placeholder input ]                  ← text / email / number / date types
//   or
//   [ option 1 ] [ option 2 ] [+ Add option] ← SELECT / RADIO / CHECKBOX
//
// It owns no state: it shows `question` and calls `actions` (from
// useQuestions) to change it. Every change goes back up to EditForm.
// =============================================================================

import { QuestionType } from "@/generated/prisma/enums";
import { OptionsCard } from "./OptionCard";
import { Button } from "@/components/ui/button";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Asterisk,
  Calendar,
  GripVertical,
  Hash,
  Info,
  Mail,
  Plus,
  Trash,
  Type,
} from "lucide-react";
import { EditableTextField } from "./EditableText";
import { QuestionPreferences } from "./QuestionPreferences";
import { FiledClassName } from "../responses/InputField";
import { InputCustom } from "@/components/ui-custom/InputCustom";
import { cn } from "cn";
import { useEffect } from "react";
import { CHOICE_TYPE } from "@/types/forms.types";
import { useQuestions } from "@/hooks/useQuestions";
import { EditableQuestion } from "@/schemas/form.schema";

// Classes for an icon placed INSIDE an input, on the left
// (the input gets pl-9 so the text doesn't go under the icon).
// pointer-events-none: clicks go through the icon to the input.
export const iconClass =
  "absolute left-3 size-4 text-muted-foreground pointer-events-none";

// For each non-choice type: the icon shown in the placeholder input,
// its hint text, and whether the placeholder can be edited.
// DATE is not editable: a date input shows the browser's own date picker,
// so a placeholder would never be visible to respondents.
// Partial<...> because choice types (SELECT/RADIO/CHECKBOX) have no entry.
const ANSWER_PREVIEW: Partial<
  Record<
    QuestionType,
    { icon: React.ReactNode; text: string; editable: boolean }
  >
> = {
  TEXT: {
    icon: <Type className={iconClass} />,
    text: "Type a placeholder",
    editable: true,
  },
  TEXTAREA: {
    icon: <AlignLeft className={iconClass} />,
    text: "Type a placeholder",
    editable: true,
  },
  EMAIL: {
    icon: <Mail className={iconClass} />,
    text: "Type a placeholder",
    editable: true,
  },
  NUMBER: {
    icon: <Hash className={iconClass} />,
    text: "Type a placeholder",
    editable: true,
  },
  DATE: {
    icon: <Calendar className={iconClass} />,
    text: "Type a placeholder",
    editable: false,
  },
};

// The input under a non-choice question. What the admin types here becomes
// the question's PLACEHOLDER (the grey hint respondents see in the answer box).
const AnswerPreview = ({
  type,
  value,
  onChange,
}: {
  type: QuestionType;
  value: string;
  onChange: (value: string) => void;
}) => {
  const preview = ANSWER_PREVIEW[type];
  if (!preview) return null; // choice types: OptionsCard is shown instead

  // DATE: a read-only, unclickable preview (tabIndex -1 = skipped by Tab)
  if (!preview.editable)
    return (
      <InputCustom
        iconUsed={preview.icon}
        autoFocus={false}
        readOnly
        tabIndex={-1}
        placeholder={preview.text}
        className={cn(FiledClassName, "pl-9 pointer-events-none")}
      />
    );

  // Others: a controlled input (value from state, onChange updates state).
  // maxLength 200 = same limit as the zod schema on the server.
  return (
    <InputCustom
      iconUsed={preview.icon}
      autoFocus={false}
      value={value}
      maxLength={200}
      onChange={(e) => onChange(e.target.value)}
      placeholder={preview.text}
      className={cn(FiledClassName, "pl-9")}
    />
  );
};

export const QuestionCard = ({
  order,
  question,
  isLast,
  isFirst,
  actions,
  newQuestion,
  error,
  removeError,
}: {
  order: number; // position in the list (0, 1, 2...), used to move it
  question: EditableQuestion;
  isLast: boolean; // disables "move down"
  isFirst: boolean; // disables "move up"
  actions: ReturnType<typeof useQuestions>; // everything that edits the questions
  newQuestion: string | null; // id of the question just added
  error: string | null; // validation message from the last Save
  removeError: (qId: string) => void;
}) => {
  // SELECT / RADIO / CHECKBOX have options; the other types have a placeholder
  const hasOptions = CHOICE_TYPE.includes(question.type);

  // As soon as this question changes (label, options, required...), its
  // error is out of date, so we clear it. Runs on every change of `question`.
  // removeError is left out of the deps on purpose: it's a new function on
  // every render, and including it would run this effect every render.
  useEffect(() => {
    removeError(question.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question]);

  return (
    // pl-6.5 on mobile leaves room for the ⋮ button; on desktop (md) the side
    // buttons hang outside the column instead
    <div className="group pl-6.5 md:pl-0">
      {/* Validation error badge (after a blocked Save / Publish) */}
      {error && (
        <span className="flex px-4 p-2 border-2 border-red-300 w-fit rounded-full items-center gap-2 font-semibold">
          <Info /> {error}
        </span>
      )}

      {/* `relative` box around ONLY the label row, so the side buttons can be
        centered on the label (top-1/2 -translate-y-1/2), not on the whole card */}
      <div className="relative flex-1">
        {/* Side buttons: right-full = placed just outside, to the left */}
        <div className="absolute right-full top-1/2 -translate-y-1/2 flex items-center gap-0.5 pr-2">
          {/* ↑ ↓ 🗑 are desktop only (hidden md:block); on mobile the same
            actions are in the ⋮ menu */}
          <Button
            disabled={isFirst}
            className="px-1 hidden md:block"
            variant="ghost"
            onClick={() => actions.changeOrder("UP", order)}
          >
            <ArrowUp className="text-muted-foreground/70" />
          </Button>
          <Button
            className="px-1 hidden md:block"
            variant="ghost"
            disabled={isLast}
            onClick={() => actions.changeOrder("DOWN", order)}
          >
            <ArrowDown className="text-muted-foreground/70" />
          </Button>
          <Button
            className="px-1 hidden md:block"
            variant="ghost"
            onClick={() => actions.deleteQuestion(question.id)}
          >
            <Trash className="text-muted-foreground/70" />
          </Button>
          {/* ⋮ menu: Required switch, move up/down, delete (all sizes) */}
          <QuestionPreferences
            isFirst={isFirst}
            isLast={isLast}
            setRequired={(v) => actions.setQuestionRequired(question.id, v)}
            onDelete={() => actions.deleteQuestion(question.id)}
            required={question.required}
            order={order}
            orderChange={actions.changeOrder}
            trigger={
              <Button className="px-1" variant="ghost">
                <GripVertical className="text-muted-foreground/70" />
              </Button>
            }
          />
        </div>

        {/* The question label + the "required" asterisk */}
        <div className="flex items-center gap-2">
          <EditableTextField
            value={question.label}
            onChange={actions.editQuestionLabel}
            questionId={question.id}
            newQuestion={newQuestion}
            className={cn(error ? "placeholder:text-red-200" : "")}
          />
          {question.required && (
            <span className="flex items-center justify-center shrink-0 w-4 h-4 bg-foreground/70 text-background rounded-full  ">
              <Asterisk className="size-3" />
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {/* Non-choice types: the placeholder input */}
        {!hasOptions && (
          <div className="mb-1.5">
            <AnswerPreview
              type={question.type}
              value={question.placeholder}
              onChange={(value) =>
                actions.setQuestionPlaceholder(question.id, value)
              }
            />
          </div>
        )}

        {/* Choice types: the options + "Add option".
          The callbacks add question.id, so OptionsCard only deals with
          indexes and doesn't need to know which question it belongs to. */}
        {hasOptions ? (
          <div className="flex flex-col gap-2">
            <OptionsCard
              options={question.options}
              type={question.type}
              onChange={(value, index) =>
                actions.editOption(question.id, value, index)
              }
              onDelete={(index) =>
                actions.handleDeleteOption(question.id, index)
              }
              option={actions.option}
            />
            <Button
              className="flex gap-2 w-fit h-10 border-muted-foreground"
              variant={"secondary"}
              onClick={() => actions.addOption(question.id)}
            >
              <Plus className="size-4" />
              Add option
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
