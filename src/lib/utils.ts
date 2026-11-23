export { cn } from "cn";
import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE } from "@/types/forms.types";
import { z } from "zod";
import { EditableQuestion } from "@/schemas/form.schema";

export const isEmpty = (value: string | string[] | undefined) =>
  value == undefined ||
  (Array.isArray(value) ? value.length == 0 : value.trim().length == 0);

export const isValidEmail = (value: string) =>
  z.email().safeParse(value.trim()).success;

// Checks the editor's questions. Used on BOTH sides:
//   - in the browser (useFormActions) → messages shown on the cards
//   - on the server (saveForm)        → the browser can't be trusted
// Returns { questionId: "message" }; an empty object means all good.
// Each question gets ONE message: `continue` skips to the next question
// as soon as a problem is found.
export const validateQuestion = (questions: EditableQuestion[]) => {
  const hasEmptyElement = (arr: string[]) => {
    for (const a of arr) {
      if (a.trim().length == 0) return true;
    }
    return false;
  };

  const hasLongOptions = (arr: string[]) => {
    for (const a of arr) {
      if (a.trim().length > 100) return true;
    }
    return false;
  };

  const result: Record<string, string> = {};
  for (const question of questions) {
    const label = question.label.trim();

    if (label.length === 0) {
      result[question.id] = "Question title is required";
      continue;
    }
    if (label.length > 200) {
      result[question.id] = "Question title is too long (max 200 characters)";
      continue;
    }

    // The checks below are only for SELECT / RADIO / CHECKBOX
    if (!CHOICE_TYPE.includes(question.type)) continue;

    if (question.options.length === 0) {
      result[question.id] = "Add at least one option";
      continue;
    }
    if (question.options.length > 50) {
      result[question.id] = "Too many options (max 50)";
      continue;
    }
    if (hasEmptyElement(question.options)) {
      result[question.id] = "Options can't be empty";
      continue;
    }
    if (hasLongOptions(question.options)) {
      result[question.id] = "An option is too long (max 100 characters)";
      continue;
    }
  }
  return result;
};

// A new, empty question for the editor (when a type is picked in the modal).
// The "quest-" id is temporary: saveForm sees it, creates the question,
// and the editor then gets the real database id back.
// Choice types start with one empty option so there's an input to type in.
export const createQuestion = (type?: QuestionType): EditableQuestion => {
  return {
    id: `quest-${Date.now().toString()}`,
    label: "",
    type: type ?? "TEXT",
    required: true,
    options: CHOICE_TYPE.includes(type as QuestionType) ? [""] : [],
    placeholder: "",
  };
};

export const shortAge = (days: number) =>
  days < 7
    ? `${days}d`
    : days < 30
      ? `${Math.floor(days / 7)}w`
      : `${Math.floor(days / 30)}mo`;

export const capitalizeFirstChar = (str: string) =>
  str.charAt(0).toUpperCase() + str.slice(1);

export const secondsSince = (date: Date) =>
  Math.floor((Date.now() - new Date(date).getTime()) / 1000);

export const timeAgo = (date: Date) => {
  const s = secondsSince(date);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return shortAge(Math.floor(s / 86400));
};

interface DownloadOptions {
  data: BlobPart;
  fileName: string;
  mimeType: string;
}

export const downloadFile = ({
  data,
  fileName,
  mimeType,
}: DownloadOptions): void => {
  const blob = new Blob([data], { type: mimeType });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
