export { cn } from "cn";
import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE } from "@/types/forms.types";
import { z } from "zod";
import { EditableQuestion } from "@/schemas/form.schema";
import { Answer } from "@/generated/prisma/client";
import { JSX } from "react/jsx-runtime";
import { TYPE_INFO } from "@/components/forms/edit-form/QuestionTypeSelector";

export function initials(name: string) {
  if (!name) return "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export const isEmpty = (value: string | string[] | undefined) =>
  value == undefined ||
  (Array.isArray(value) ? value.length == 0 : value.trim().length == 0);

export const isValidEmail = (value: string) =>
  z.email().safeParse(value.trim()).success;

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

export const showAnswer = (answer?: Answer) => {
  if (!answer) return "—";
  if (answer.valueJson) return (answer.valueJson as string[]).join(", ");
  if (answer.valueNumber !== null) return answer.valueNumber;
  return answer.value || "—";
};

