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

  
      {1 && (
        <Button
          onClick={() => setOpenQuestionSelector(true)}
          className="shadow h-10 shadow-foreground/5"
        >
          <Plus className="size-4" />
         {questions.length > 0 ?  "Add question" : "Add your first question" }
        </Button>
      )}
    </div>
  );
};

export default EditForm;
