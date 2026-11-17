"use client";

import { ArrowLeft, Import, Plus, SwatchBook } from "lucide-react";
import { Button } from "../ui/button";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { FormWithQuestions } from "@/server/actions/form.actions";
import { EditableText } from "./edit-form/EditableText";
import { QuestionCard } from "./edit-form/QuestionCard";
import QuestionTypeSelector from "./edit-form/QuestionTypeSelector";
import { useQuestions } from "@/hooks/useQuestions";
import { useFormActions } from "@/hooks/useFormActions";

const EditForm = ({ form }: { form: FormWithQuestions }) => {
  const [title, setTitle] = useState(form.title);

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
    <div
      className={cn(
        "space-y-5 w-full mt-20 mb-20",
        saving || publishing ? "opacity-20" : "",
      )}
    >
      <QuestionTypeSelector
        isOpen={openQuestionSelector}
        setOpen={setOpenQuestionSelector}
        onSelect={handleSelect}
      />

      <div className="flex font-semibold text-muted-foreground">
        <div className="flex flex-row items-center justify-center gap-2">
          <span className="flex items-center justify-center h-10 w-10 bg-accent rounded-full">
            <SwatchBook className="size-5" />
          </span>
        </div>
      </div>

      <div className={cn("flex flex-col gap-1")}>
        <EditableText
          value={title}
          onChange={setTitle}
          className="text-2xl font-bold"
        />
      </div>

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
          removeError={(qId: string) =>
            setErrors((prev) => {
              if (!(qId in prev)) return prev
              const copy = { ...prev };
              delete copy[qId];
              return copy;
            })
          }
        />
      ))}

      {questions.length === 0 && (
        <div className="flex flex-col gap-1 -translate-x-3">
          <Button
            onClick={() => setOpenQuestionSelector(true)}
            variant={"secondary"}
            className="flex justify-start text-muted-foreground w-fit gap-3 border border-muted-foreground "
          >
            <Plus className="size-4" />
            Add your first question
          </Button>
          <Button
            variant={"secondary"}
            className="flex justify-start text-muted-foreground w-fit gap-3"
          >
            <Import className="size-4" /> Import JSON
          </Button>
          <Button
            variant={"secondary"}
            className="flex justify-start text-muted-foreground w-fit gap-3"
          >
            <ArrowLeft className="size-4" /> Go back to forms
          </Button>
        </div>
      )}

      {questions.length > 0 && (
        <Button
          onClick={() => setOpenQuestionSelector(true)}
          className="shadow h-10 shadow-foreground/5"
        >
          Add question <Plus className="size-4" />
        </Button>
      )}
    </div>
  );
};

export default EditForm;
