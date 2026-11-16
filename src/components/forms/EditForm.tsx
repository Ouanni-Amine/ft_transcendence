"use client";

import { QuestionType } from "@/generated/prisma/browser";
import { ArrowLeft, ArrowRight, Import, Plus } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { FormWithQuestions, saveForm } from "@/server/actions/form.actions";
import { toast } from "sonner";
import { Spinner } from "../ui/spinner";
import { EditableText } from "./edit-form/EditableText";
import { QuestionCard } from "./edit-form/QuestionCard";
import { useForm } from "@/contexts/FormActionsContext";
import QuestionTypeSelector from "./edit-form/QuestionTypeSelector";

export const QUESTION_TYPE = Object.values(QuestionType);
export const CHOICE_TYPE: QuestionType[] = ["SELECT", "RADIO", "CHECKBOX"];

export type EditableQuestion = {
  label: string;
  id: string;
  type: QuestionType;
  required: boolean;
  options: string[];
  placeholder: string;
};

const EditForm = ({ form }: { form: FormWithQuestions }) => {
  const { organizationId } = useParams<{ organizationId: string }>();
  const [title, setTitle] = useState(form.title);
  const [description, setDescription] = useState(form.description ?? "");
  const [saving, setSaving] = useState(false);
  const [questions, setQuestions] = useState<EditableQuestion[]>(
    form.questions.map((q) => ({
      label: q.label,
      required: q.required,
      id: q.id,
      options: q.options.map((o) => o.label),
      type: q.type,
      placeholder: q.placeholder ?? "",
    })),
  );

  const [openQuestionSelector, setOpenQuestionSelector] = useState(false);

  const { setActions } = useForm();

  const handleSave = async () => {
    setSaving(true);
    const freshForm = await saveForm({
      formId: form.id,
      data: { title: title, description: description, questions: questions },
    });
    if (freshForm) {
      toast.success("Saved");
      setQuestions(
        freshForm.questions.map((q) => ({
          label: q.label,
          required: q.required,
          id: q.id,
          options: q.options.map((o) => o.label),
          type: q.type,
          placeholder: q.placeholder ?? "",
        })),
      );
    } else {
      toast.error("Not saved");
    }
    setSaving(false);
  };

  useEffect(() => {
    setActions({ saving, onSave: handleSave, onPublish: () => {} });
  }, [title, description, saving, questions]);

  useEffect(() => {
    return () => setActions(null);
  }, []);

  const deleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id != id));
  };

  const changeOrder = (move: "UP" | "DOWN", index: number) => {
    const copy = [...questions]; // a NEW array with the same items
    const target = move === "UP" ? index - 1 : index + 1;

    [copy[index], copy[target]] = [copy[target], copy[index]]; // swap the two items

    setQuestions(copy); // new array → React re-renders
  };

  const addOption = (id: string) => {
    setQuestions(
      questions.map((q) =>
        q.id === id ? { ...q, options: [...q.options, ""] } : q,
      ),
    );
  };

  const editOption = (id: string, val: string, index: number) => {
    setQuestions(
      questions.map((q) =>
        q.id === id
          ? {
              ...q,
              options: q.options.map((o, i) => (i === index ? val : o)),
            }
          : q,
      ),
    );
  };

  const handleDeleteOption = (id: string, index: number) => {
    setQuestions(
      questions.map((q) =>
        q.id === id
          ? {
              ...q,
              options: q.options.filter((_, i) => i != index),
            }
          : q,
      ),
    );
  };

  const createQuestion = (type?: QuestionType): EditableQuestion => {
    return {
      id: `quest-${Date.now().toString()}`,
      label: "",
      type: type ?? "TEXT",
      required: true,
      options: CHOICE_TYPE.includes(type as QuestionType) ? [""] : [],
      placeholder: "",
    };
  };

  const setQuestionType = (id: string, value: QuestionType) => {
    if (
      CHOICE_TYPE.includes(value) &&
      questions.find((q) => q.id == id)?.options.length == 0
    ) {
      setQuestions(
        questions.map((q) =>
          q.id === id ? { ...q, type: value, options: [""] } : q,
        ),
      );
    } else
      setQuestions(
        questions.map((q) => (q.id === id ? { ...q, type: value } : q)),
      );
  };

  const editQuestionLabel = (id: string, value: string) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, label: value } : q)),
    );
  };

  const setQuestionPlaceholder = (id: string, value: string) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, placeholder: value } : q)),
    );
  };

  const addQuetion = () => {
    setQuestions((prev) => [...prev, createQuestion()]);
  };

  const setQuestionRequired = (id: string, value: boolean) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, required: value } : q)),
    );
  };

  const handleSelect = (type: QuestionType) => {
    setQuestions((prev) => [...prev, createQuestion(type)]);
  };

  return (
    <div className="space-y-5 w-full mt-20 mb-20">
      <QuestionTypeSelector
        isOpen={openQuestionSelector}
        setOpen={setOpenQuestionSelector}
        onSelect={handleSelect}
      />
      <div
        className={cn(
          "flex flex-col gap-1",
          saving ? "opacity-30" : "opacity-100",
        )}
      >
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
          onDelete={deleteQuestion}
          onChangeOrder={changeOrder}
          isLast={index == questions.length - 1}
          isFirst={index == 0}
          onAdd={() => addOption(q.id)}
          onEditOption={editOption}
          setType={setQuestionType}
          setLabel={editQuestionLabel}
          setRequired={setQuestionRequired}
          setPlaceholder={setQuestionPlaceholder}
          deleteOption={handleDeleteOption}
          setOpen={setOpenQuestionSelector}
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
