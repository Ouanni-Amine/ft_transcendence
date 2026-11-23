import { Form, Prisma } from "@/generated/prisma/client";
import { QuestionType } from "@/generated/prisma/enums";

export const QUESTION_TYPE = Object.values(QuestionType);
export const CHOICE_TYPE: QuestionType[] = ["SELECT", "RADIO", "CHECKBOX"];

export type FormItem = Pick<Form, "id" | "title" | "status"> & {
  responses: number;
  createdBy: string;
  updatedAt: string;
  totalPages: number;
  totalForms: number;
};

export type FormWithQuestions = Prisma.FormGetPayload<{
  include: {
    questions: {
      include: { options: true };
    };
  };
}>;

export const PAGE_SIZE = 10;

// Most questions a form can have (used by the editor, zod and the server)
export const MAX_QUESTIONS = 100;
