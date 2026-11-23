import { z } from "zod";

import { QuestionType } from "@/generated/prisma/enums";
import { MAX_QUESTIONS } from "@/types/forms.types";

// One question as the editor holds it. Also the source of the
// EditableQuestion type (bottom of the file), so the type and the
// validation can never disagree. The limits match the inputs' maxLength.
export const QuestionSchema = z.object({
  id: z.string(),
  label: z
    .string()
    .trim()
    .min(1, "Question title is required")
    .max(200, "Question title is too long (max 200 characters)"),
  type: z.enum(QuestionType),
  required: z.boolean(),
  placeholder: z
    .string()
    .max(200, "Placeholder is too long (max 200 characters)"),
  options: z
    .array(
      z.string().trim().max(100, "An option is too long (max 100 characters)"),
    )
    .max(50, "Too many options (max 50)"),
});

// What saveForm receives: checked on the server before touching the database
export const saveFormSchema = z.object({
  formId: z.string().min(1),
  data: z.object({
    title: z
      .string()
      .trim()
      .max(100, "Form title is too long (max 100 characters)"),
    questions: z
      .array(QuestionSchema)
      .max(MAX_QUESTIONS, `Too many questions (max ${MAX_QUESTIONS})`),
  }),
});

export const submissionSchema = z.object({
  answers: z
    .record(
      z.string().max(100), // keys are question IDs, which are short
      z.union([z.string().max(5000), z.array(z.string().max(100)).max(50)]),
    )
    .refine((a) => Object.keys(a).length <= 120, "Too many answers"),
});

// Shape of an exported form file: no ids, new ones are given on import
export const QuestionsArraySchema = z.object({
  title: z.string(),
  questions: z.array(QuestionSchema.omit({ id: true })),
});

export type EditableQuestion = z.infer<typeof QuestionSchema>;
