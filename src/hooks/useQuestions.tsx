// =============================================================================
// useQuestions  —  owns the list of questions and every way to edit it
//
// RULE used everywhere here: never change the array/objects in place.
// Always build a NEW array (map / filter / spread). React compares the old
// and new array by reference: same reference = "nothing changed" = no
// re-render. So `questions[0].label = "x"` would NOT update the screen.
//
// Pattern used by most functions:
//   questions.map((q) => (q.id === id ? { ...q, field: newValue } : q))
//   → copy of the list where only the matching question is replaced by a
//     copy with one field changed; every other question stays the same.
// =============================================================================

import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE } from "@/types/forms.types";
import { useState } from "react";
import { EditableQuestion } from "@/schemas/form.schema";

export const useQuestions = (initial: EditableQuestion[]) => {
  // The questions shown in the editor (the "draft" until Save)
  const [questions, setQuestions] = useState<EditableQuestion[]>(initial);

  // Id of the question that just got a new option.
  // OptionsCard uses it to autofocus the new (empty) option input.
  const [option, setOption] = useState<string | null>(null);

  // Remove one question. filter → new array without it.
  // (The server soft-deletes it on the next Save: see saveForm.)
  const deleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id != id));
  };

  // Move a question one step up or down by swapping it with its neighbour.
  // No bounds check needed: the buttons are disabled on the first/last card.
  const changeOrder = (move: "UP" | "DOWN", index: number) => {
    const copy = [...questions]; // a NEW array with the same items
    const target = move === "UP" ? index - 1 : index + 1;

    [copy[index], copy[target]] = [copy[target], copy[index]]; // swap the two items

    setQuestions(copy); // new array → React re-renders
  };

  // Add an empty option at the end of one question, and remember which
  // question it was so the new input gets the focus.
  const addOption = (id: string) => {
    setQuestions(
      questions.map((q) =>
        q.id === id ? { ...q, options: [...q.options, ""] } : q,
      ),
    );
    setOption(id);
  };

  // Change the text of option number `index` in one question.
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

  // Remove option number `index` from one question.
  // filter (not splice): splice would change the old array in place.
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

  // Change a question's type. When switching to a choice type
  // (SELECT / RADIO / CHECKBOX) with no options yet, add one empty option
  // so the user has an input to type in.
  // (Not used by the UI right now: the type is picked when the question is
  // created. Kept for a "change type" feature.)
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

  // The question title
  const editQuestionLabel = (id: string, value: string) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, label: value } : q)),
    );
  };

  // The grey hint text shown inside the answer input on the public form
  const setQuestionPlaceholder = (id: string, value: string) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, placeholder: value } : q)),
    );
  };

  // The "Required" switch in the question menu
  const setQuestionRequired = (id: string, value: boolean) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, required: value } : q)),
    );
  };

  // Everything is returned in one object. EditForm passes this whole object
  // to each QuestionCard as `actions`, instead of ~10 separate props.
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
