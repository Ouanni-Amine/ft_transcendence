import type { Form, FormStatus, Prisma } from "@/generated/prisma/client";
import { QuestionType } from "@/generated/prisma/enums";
import type { getFormResponses } from "@/server/actions/form.actions";

export const QUESTION_TYPE = Object.values(QuestionType);
export const CHOICE_TYPE: QuestionType[] = ["SELECT", "RADIO", "CHECKBOX"];

export const PAGE_SIZE = 10;

// Most questions a form can have (used by the editor, zod and the server)
export const MAX_QUESTIONS = 100;

// The status filter on the forms list ("ALL" = no filter)
export type FormsStatusWithAll = FormStatus | "ALL";

// One row of the forms list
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

export type QuestionWithOptions = Prisma.QuestionGetPayload<{
  include: {
    options: true;
  };
}>;

// Everything the submissions page gets from getFormResponses
export type FormResponse = NonNullable<
  Awaited<ReturnType<typeof getFormResponses>>
>;
