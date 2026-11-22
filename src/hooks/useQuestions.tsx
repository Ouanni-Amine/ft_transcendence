import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE } from "@/types/forms.types";
import { useState } from "react";
import { EditableQuestion } from "@/schemas/form.schema";

export const useQuestions = (initial: EditableQuestion[]) => {
  const [questions, setQuestions] = useState<EditableQuestion[]>(initial);
  const [option, setOption] = useState<string | null>(null);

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
    setOption(id);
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

  const setQuestionRequired = (id: string, value: boolean) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, required: value } : q)),
    );
  };

  return {
    questions,
    setQuestions,
    setQuestionRequired,
    setQuestionPlaceholder,
    editQuestionLabel,
    setQuestionType,
    handleDeleteOption,
    addOption,
    deleteQuestion,
    changeOrder,
    editOption,
    option,
    setOption,
  };
};
