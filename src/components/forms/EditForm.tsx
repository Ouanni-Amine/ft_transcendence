"use client";

// =============================================================================
// EDIT FORM  —  the editor screen (runs in the browser)
//
// This component only CONNECTS things and DRAWS them. The logic lives in:
//   - useQuestions    → the list of questions + every function that edits it
//   - useFormActions  → save / publish / unpublish, errors, "unsaved changes",
//                       and sending the Save/Publish buttons to the top bar
//
// Tree:
//   EditForm
//   ├─ QuestionTypeSelector   (modal: pick the type of a new question)
//   ├─ EditableText           (the form title)
//   ├─ QuestionCard × N       (one per question)
//   │   ├─ side buttons + QuestionPreferences menu
//   │   ├─ EditableTextField  (the question label)
//   │   ├─ AnswerPreview      (placeholder input, for non-choice types)
//   │   └─ OptionsCard        (options, for SELECT / RADIO / CHECKBOX)
//   └─ "Add question" button  (opens the modal)
//
// The Save / Publish / Preview buttons are NOT here: they are drawn by
// TopBarFormActions in the top bar, through FormActionsContext.
// =============================================================================

import type { FormWithQuestions } from "@/types/forms.types";

import { Plus } from "lucide-react";
import { Button } from "../ui/button";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { EditableText } from "./edit-form/EditableText";
import { QuestionCard } from "./edit-form/QuestionCard";
import QuestionTypeSelector from "./edit-form/QuestionTypeSelector";
import { useQuestions } from "@/hooks/useQuestions";
import { useFormActions } from "@/hooks/useFormActions";

const EditForm = ({ form }: { form: FormWithQuestions }) => {
  // a state for the form title
  const [title, setTitle] = useState(form.title);

  // custom hook for questions actions
  // The database shape is turned into the simpler "EditableQuestion" shape:
  //   - options become plain strings (["Yes", "No"]) instead of objects
  //   - a null placeholder becomes "" so the inputs are always controlled
  const questionActions = useQuestions(
    form.questions.map((q) => ({
      label: q.label,
      required: q.required,
      id: q.id,
      options: q.options.map((o) => o.label),
      type: q.type,
      placeholder: q.placeholder ?? "",
    })),
  );
  const { questions, setQuestions, setOption } = questionActions;

  // custom hook for the formActions in general
  // It gets the current data (title, questions) so it can save it, and the
  // setters so it can replace the questions with the fresh ones after a save.
  const {
    saving,
    publishing,
    errors,
    setErrors,
    handleSelect,
    openQuestionSelector,
    setOpenQuestionSelector,
    questionId,
  } = useFormActions({
    form: form,
    title,
    setQuestions,
    setOption,
    questions,
  });

  return (
    // the whole editor gets a low opacity while saving or publishing
    <div
      className={cn(
        "space-y-5 w-full mt-20 mb-20",
        saving || publishing ? "opacity-20" : "",
      )}
    >
      {/* This is a modal that shows the question types selector. It takes
        openQuestionSelector + setOpen, and handleSelect: when the user picks
        a type, handleSelect creates the question, then the modal closes.
      */}
      <QuestionTypeSelector
        isOpen={openQuestionSelector}
        setOpen={setOpenQuestionSelector}
        onSelect={handleSelect}
      />

      {/* Editable text field: sets the title of the form */}
      <div className="flex flex-col gap-1">
        <EditableText
          value={title}
          onChange={setTitle}
          className="text-2xl font-bold"
        />
      </div>

      {/* Here is the QuestionCard: we map over the questions and show one
        QuestionCard for each.
        - key={q.id} (not the index) so React keeps each card's inputs with
          the right question when they are reordered or deleted
        - order / isFirst / isLast are used by the move up / down buttons
        - newQuestion = id of the question just added (it gets the focus)
        - error = this question's validation message, if any
      */}
      {questions.map((q, index) => (
        <QuestionCard
          key={q.id}
          order={index}
          question={q}
          isLast={index == questions.length - 1}
          isFirst={index == 0}
          actions={questionActions}
          newQuestion={questionId}
          error={errors[q.id]}
          // Remove this question's error once the user edits it.
          // Returning `prev` when there is nothing to remove keeps the same
          // object, so React doesn't re-render (and no render loop).
          removeError={(qId: string) =>
            setErrors((prev) => {
              if (!(qId in prev)) return prev;
              const copy = { ...prev };
              delete copy[qId];
              return copy;
            })
          }
        />
      ))}

      {/* Opens the question type modal */}
      <Button
        onClick={() => setOpenQuestionSelector(true)}
        className="shadow h-10 shadow-foreground/5"
      >
        <Plus className="size-4" />
        {questions.length > 0 ? "Add question" : "Add your first question"}
      </Button>
    </div>
  );
};

export default EditForm;
