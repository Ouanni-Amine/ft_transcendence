import { QuestionType } from "@/generated/prisma/enums";

export const QUESTION_TYPE = Object.values(QuestionType);
export const CHOICE_TYPE: QuestionType[] = ["SELECT", "RADIO", "CHECKBOX"];

export const PAGE_SIZE = 20;

// Most questions a form can have (used by the editor, zod and the server)
export const MAX_QUESTIONS = 100;
