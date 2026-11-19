import { QuestionType } from "@/generated/prisma/enums";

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

export const PAGE_SIZE = 20;
