export { cn } from "cn";
import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE, EditableQuestion } from "@/types/forms.types";
import { z } from "zod";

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

  const result: Record<string, string> = {};
  for (const question of questions) {
    if (question.label.trim().length == 0) {
      result[question.id] = "No label";
    }
    if (
      CHOICE_TYPE.includes(question.type) &&
      (question.options.length == 0 || hasEmptyElement(question.options))
    ) {
      result[question.id] = "Need attention";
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

export const getDiffDate = (date1: Date, date2: Date) => {
  const diffInMs = Math.abs(date2.getTime() - date1.getTime());
  const diffInDays = Math.round(diffInMs / (1000 * 60 * 60 * 24));
  return diffInDays;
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
