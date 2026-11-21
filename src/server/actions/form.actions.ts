"use server";

import { CHOICE_TYPE, PAGE_SIZE } from "@/types/forms.types";

import type { FormsStatusWithAll } from "@/components/forms/FormList";
import { isEmpty, isValidEmail, validateQuestion } from "@/lib/utils";
import type { Form, FormStatus, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  EditableQuestion,
  saveFormSchema,
  submissionSchema,
} from "@/schemas/form.schema";
import { getCurrentUserId } from "@/_temp_utils_/auth";
import { H_POT, OPENED_AT } from "@/lib/constants";
import { headers } from "next/headers";
import { isRateLimited } from "../rate-limit/rateLimiter";
import { publishSubmissionCreated } from "../events/submission.events";

export type FormItem = Pick<Form, "id" | "title" | "status"> & {
  responses: number;
  createdBy: string;
  updatedAt: string;
  totalPages: number;
  totalForms: number;
};

export const getFormsByOrg = async ({
  orgId,
  status = "ALL",
  q = "",
  page = 1,
  date,
}: {
  orgId: string;
  page: number;
  status: FormsStatusWithAll;
  q: string;
  date: string;
}): Promise<FormItem[]> => {
  const where = {
    organizationId: orgId,
    status: status === "ALL" ? undefined : status,
    title: { contains: q, mode: "insensitive" as const },
  };

  try {
    const userId = await getCurrentUserId();
    // also check if the user on that organization and has the right to view
    if (!userId) return [];

    const forms = await prisma.form.findMany({
      where,

      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      orderBy: { createdAt: date === "desc" ? "desc" : "asc" },
      include: {
        createdBy: { select: { name: true } },
        _count: { select: { submissions: true } },
      },
    });

    const totalForms = await prisma.form.count({ where });
    const totalPages = Math.ceil(totalForms / PAGE_SIZE);

    return forms.map((form) => ({
      id: form.id,
      title: form.title,
      status: form.status,
      responses: form._count.submissions,
      createdBy: form.createdBy?.name ?? "Unknown",
      updatedAt: form.updatedAt.toDateString(),
      totalPages,
      totalForms,
    }));
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const deleteForm = async (formId: string): Promise<boolean> => {
  const userId = await getCurrentUserId();
  // also check if the user on that organization and has the right to view
  if (!userId) return false;
  try {
    const [, form] = await prisma.$transaction([
      prisma.answer.deleteMany({
        where: {
          submission: {
            formId: formId,
          },
        },
      }),
      prisma.form.delete({
        where: {
          id: formId,
        },
      }),
    ]);
    revalidatePath(`/organizations/${form.organizationId}/forms`);
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const updateFormStatus = async (
  formId: string,
  newStatus: FormStatus,
) => {
  const userId = await getCurrentUserId();
  // also check if the user on that organization and has the right to view
  if (!userId) return false;
  try {
    if (newStatus == "PUBLISHED") {
      const countOfQuestions = await prisma.question.count({
        where: {
          formId: formId,
          deletedAt: null,
        },
      });
      if (countOfQuestions === 0) return false;
    }
    const f = await prisma.form.update({
      where: {
        id: formId,
      },
      data: {
        status: newStatus,
        publishedAt: newStatus === "PUBLISHED" ? new Date() : undefined,
      },
    });
    revalidatePath(`/organizations/${f.organizationId}/forms`);
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const createInsights = async (formId: string) => {
  const userId = await getCurrentUserId();
  // also check if the user on that organization and has the right to view
  if (!userId) return false;
  try {
    await prisma.insights.create({
      data: {
        formId: formId,
      },
    });
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const createNewForm = async ({
  orgId,
}: {
  orgId: string;
}): Promise<{ status: boolean; form: Form | null }> => {
  const userId = await getCurrentUserId();
  // also check if the user on that organization and has the right to view
  if (!userId) return { status: false, form: null };
  try {
    const [form] = await Promise.all([
      await prisma.form.create({
        data: {
          organizationId: orgId,
          createdById: userId,
          title: "",
        },
      }),
    ]);

    if (form) return { status: true, form };
    return { status: false, form: null };
  } catch (error) {
    console.log(error);
    return { status: false, form: null };
  }
};

export type FormWithQuestions = Prisma.FormGetPayload<{
  include: {
    questions: {
      include: { options: true };
    };
  };
}>;

export const getFormById = async (
  formId: string,
  needAuth = true,
): Promise<FormWithQuestions | null> => {
  if (needAuth) {
    const userId = await getCurrentUserId();
    // also check if the user on that organization and has the right to view
    if (!userId) return null;
  }
  try {
    const form = await prisma.form.findUnique({
      where: {
        id: formId,
      },
      include: {
        questions: {
          where: {
            deletedAt: null,
          },
          include: {
            options: {
              orderBy: { position: "asc" },
            },
          },
          orderBy: { position: "asc" },
        },
      },
    });
    return form;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const updateFormInsight = async (formId: string) => {
  try {
    await prisma.insights.upsert({
      where: {
        formId: formId,
      },
      create: {
        visits: 1,
        formId: formId,
      },
      update: {
        visits: {
          increment: 1,
        },
      },
    });
  } catch {}
};

export const saveForm = async ({
  formId,
  data,
}: {
  formId: string;
  data: { title: string; questions: EditableQuestion[] };
}) => {
  const userId = await getCurrentUserId();
  // also check if the user on that organization and has the right to view
  if (!userId) return { ok: false, error: "You need to be logged in" };

  const result = saveFormSchema.safeParse({ formId, data });
  if (!result.success) {
    return { ok: false, error: result.error.issues[0].message };
  }

  data = result.data.data;

  const isNew = (id: string) => id.startsWith("quest-");
  const keptId = data.questions.filter((q) => !isNew(q.id)).map((q) => q.id);

  const errors = validateQuestion(data.questions);
  if (Object.keys(errors).length > 0) {
    // Same message the editor shows on the question card
    return { ok: false, error: Object.values(errors)[0] };
  }

  const questionWithUniqeOptions = data.questions.map((question) => {
    if (CHOICE_TYPE.includes(question.type)) {
      return {
        ...question,
        options: [...new Set(question.options.map((o) => o.trim()))],
      };
    } else return question;
  });

  try {
    const [form] = await prisma.$transaction([
      prisma.form.update({
        where: { id: formId },
        data: {
          title: data.title,
        },
      }),
      prisma.question.updateMany({
        where: {
          formId: formId,
          deletedAt: null,
          id: { notIn: keptId },
        },
        data: {
          deletedAt: new Date(),
        },
      }),
      ...questionWithUniqeOptions.map((q, index) => {
        const fields = {
          label: q.label,
          type: q.type,
          required: q.required,
          placeholder: q.placeholder.trim() || null,
          position: index,
        };
        const options = q.options.map((o, index) => ({
          label: o,
          position: index,
        }));
        return isNew(q.id)
          ? prisma.question.create({
              data: {
                ...fields,
                formId: formId,
                options: { create: options },
              },
            })
          : prisma.question.update({
              where: {
                id: q.id,
                formId: formId,
              },
              data: {
                ...fields,
                options: {
                  deleteMany: {},
                  create: options,
                },
              },
            });
      }),
    ]);
    revalidatePath(`/organizations/${form.organizationId}/forms`);
    return { ok: true, data: await getFormById(formId) };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not save your form" };
  }
};

export type FormWithQuestionsAndOptions = Prisma.FormGetPayload<{
  include: {
    questions: {
      include: {
        options: true;
      };
    };
  };
}>;

export type QuestionWithOptions = Prisma.QuestionGetPayload<{
  include: {
    options: true;
  };
}>;

export const saveSubmission = async (
  formId: string,
  answers_: Record<string, string | string[]>,
) => {
  if (answers_[H_POT]) return { ok: true };
  const duration = Number(answers_[OPENED_AT]);
  if (!duration || duration < 3000) return { ok: true };

  const blocked = await isRateLimited(formId);
  if (blocked)
    return { ok: false, error: "Too many attemps please try again later" };

  const result = submissionSchema.safeParse({ answers: answers_ });
  if (!result.success) {
    return { ok: false, error: "Some of your responses are wrong" };
  }

  const answers = result.data.answers;

  try {
    const form = await prisma.form.findUnique({
      where: {
        id: formId,
      },
      include: {
        questions: {
          where: { deletedAt: null },
          include: {
            options: true,
          },
        },
      },
    });
    if (!form || form.status !== "PUBLISHED")
      return {
        ok: false,
        error: "This form doesn't exist or is closed",
      };

    const missing = form.questions.filter(
      (q) => q.required && isEmpty(answers[q.id]),
    );
    if (missing.length > 0)
      return { ok: false, error: "Some required questions are not answered" };

    const badShape = form.questions.find(
      (q) =>
        !isEmpty(answers[q.id]) &&
        Array.isArray(answers[q.id]) !== (q.type === "CHECKBOX"),
    );
    if (badShape) return { ok: false, error: "Something went wrong" };

    const badDate = form.questions.find(
      (q) =>
        q.type === "DATE" &&
        !isEmpty(answers[q.id]) &&
        isNaN(Date.parse(answers[q.id] as string)),
    );
    if (badDate) return { ok: false, error: "Please enter a valid date" };

    const tooLong = form.questions.find(
      (q) =>
        typeof answers[q.id] === "string" &&
        (answers[q.id] as string).length >
          (q.type === "TEXTAREA" ? 5000 : 1000),
    );
    if (tooLong) return { ok: false, error: "An answer is too long" };

    const badEmail = form.questions.find(
      (q) =>
        q.type == "EMAIL" &&
        !isEmpty(answers[q.id]) &&
        !isValidEmail(answers[q.id] as string),
    );
    if (badEmail) return { ok: false, error: "Please enter a valid email" };

    const badNumber = form.questions.find(
      (q) =>
        q.type == "NUMBER" &&
        !isEmpty(answers[q.id]) &&
        isNaN(Number(answers[q.id])),
    );
    if (badNumber) return { ok: false, error: "Please enter a valid number" };

    const badChoice = form.questions.find((q) => {
      if (!CHOICE_TYPE.includes(q.type) || isEmpty(answers[q.id])) return false;
      const options = q.options.map((o) => o.label);
      const picked = Array.isArray(answers[q.id])
        ? (answers[q.id] as string[])
        : [answers[q.id] as string];

      return !picked.every((v) => options.includes(v));
    });

    if (badChoice) return { ok: false, error: "Something went wrong" };

    const rows = form.questions
      .filter((q) => !isEmpty(answers[q.id]))
      .map((q) => {
        const value = answers[q.id];
        if (q.type == "CHECKBOX") return { questionId: q.id, valueJson: value };
        if (q.type == "NUMBER")
          return { questionId: q.id, valueNumber: Number(value) };
        return { questionId: q.id, value: value as string };
      });

    await prisma.submission.create({
      data: {
        formId,
        answers: { create: rows },
      },
    });

    publishSubmissionCreated(form.organizationId)

    return { ok: true };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not save your response" };
  }
};

export type FormResponse = NonNullable<
  Awaited<ReturnType<typeof getFormResponses>>
>;

export const getFormResponses = async (formId: string, filterDate: string) => {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const order = filterDate === "asc" ? "asc" : "desc";

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  try {
    const [form, last7days, lastSubmission] = await Promise.all([
      prisma.form.findUnique({
        where: {
          id: formId,
        },
        include: {
          questions: {
            orderBy: { position: "asc" },
            select: {
              id: true,
              label: true,
              type: true,
              deletedAt: true,
              required: true,
            },
          },
          submissions: {
            orderBy: { submittedAt: order },
            include: { answers: true },
          },
          _count: { select: { submissions: true } },
        },
      }),
      prisma.submission.count({
        where: {
          formId,
          submittedAt: {
            gte: sevenDaysAgo,
          },
        },
      }),
      prisma.submission.findFirst({
        where: { formId },
        orderBy: { submittedAt: "desc" },
        select: { submittedAt: true },
      }),
    ]);

    if (!form) return null;

    return {
      id: form.id,
      status: form.status,
      title: form.title,
      questions: form.questions,
      submissions: form.submissions,
      total: form._count.submissions,
      last7days,
      lastSubmission: lastSubmission?.submittedAt,
    };
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const deleteSubmission = async (submissionId: string) => {
  const userId = await getCurrentUserId();
  if (!userId) return false;
  // also check organization permission //

  try {
    await prisma.submission.delete({
      where: {
        id: submissionId,
      },
    });
    revalidatePath(
      "/organizations/[organizationId]/(dashboard)/forms/[id]/submissions",
      "page",
    );
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};
