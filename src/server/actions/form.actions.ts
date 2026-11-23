"use server";

import {
  CHOICE_TYPE,
  PAGE_SIZE,
  type FormItem,
  type FormsStatusWithAll,
  type FormWithQuestions,
} from "@/types/forms.types";
import { isEmpty, isValidEmail, validateQuestion } from "@/lib/utils";
import type {
  Form,
  FormStatus,
  OrganizationRole,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  EditableQuestion,
  saveFormSchema,
  submissionSchema,
} from "@/schemas/form.schema";
import { getCurrentUserId } from "@/lib/auth";
import { requireAdmin } from "@/lib/permissions";
import { H_POT, OPENED_AT } from "@/lib/constants";
import { isRateLimited } from "../rate-limit/rateLimiter";
import { publishSubmissionCreated } from "../events/submission.events";

// ---------------------------------------------------------------------------
// Access rules
//   ADMIN  → create, edit, publish/close, delete forms and submissions
//   EDITOR → (the "author") only sees the forms list and the submissions
//   not a member of the form's organization → nothing
// ---------------------------------------------------------------------------

type Access = { userId: string; role: OrganizationRole } | null;

// The logged-in user and their role in this organization (null = no access)
const getAccess = async (organizationId: string): Promise<Access> => {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const member = await prisma.orgMember.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
    select: { role: true },
  });
  return member ? { userId, role: member.role } : null;
};

// The organization a form belongs to (null = no such form)
const getFormOrgId = async (formId: string) => {
  const form = await prisma.form.findUnique({
    where: { id: formId },
    select: { organizationId: true },
  });
  return form?.organizationId ?? null;
};

// Any member of the form's organization
const isFormMember = async (formId: string) => {
  const orgId = await getFormOrgId(formId);
  return orgId !== null && (await getAccess(orgId)) !== null;
};

// An admin of the form's organization (uses the shared requireAdmin)
const isFormAdmin = async (formId: string) => {
  const orgId = await getFormOrgId(formId);
  if (!orgId) return false;
  return !("error" in (await requireAdmin(orgId)));
};

// The current user's role in an organization, so pages can hide buttons
export const getMyRole = async (
  organizationId: string,
): Promise<OrganizationRole | null> => {
  return (await getAccess(organizationId))?.role ?? null;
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
    if (!(await getAccess(orgId))) return []; // any member can view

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
      updatedAt: form.updatedAt.toISOString(), // keeps the time, for "5m" / "2h"
      totalPages,
      totalForms,
    }));
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const deleteForm = async (formId: string): Promise<boolean> => {
  if (!(await isFormAdmin(formId))) return false;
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
  if (!(await isFormAdmin(formId))) return false;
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

export const createNewForm = async ({
  orgId,
}: {
  orgId: string;
}): Promise<{ status: boolean; form: Form | null }> => {
  const admin = await requireAdmin(orgId);
  if ("error" in admin) return { status: false, form: null };
  const userId = admin.userId;
  try {
    const form = await prisma.form.create({
      data: {
        organizationId: orgId,
        createdById: userId,
        title: "",
      },
    });
    return { status: true, form };
  } catch (error) {
    console.log(error);
    return { status: false, form: null };
  }
};

export const getFormById = async (
  formId: string,
  needAuth = true,
): Promise<FormWithQuestions | null> => {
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
    // needAuth = false only for the public form page
    if (form && needAuth && !(await getAccess(form.organizationId)))
      return null;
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

// -----------------------------------------------------------------------------
// saveForm  —  called by the editor's Save / Publish (and by Import)
//
// Receives the WHOLE editor state (title + every question) and makes the
// database match it, all inside ONE transaction: if any step fails,
// nothing is saved (no half-saved form).
//
//   1. only admins of the form's organization
//   2. zod: shape and lengths (never trust what the browser sends)
//   3. validateQuestion: same rules as the editor (empty label, options...)
//   4. transaction:
//        a. update the title
//        b. soft-delete the questions removed in the editor
//        c. create the new questions / update the existing ones
//   5. return the fresh form, so the editor gets the real ids
// -----------------------------------------------------------------------------
export const saveForm = async ({
  formId,
  data,
}: {
  formId: string;
  data: { title: string; questions: EditableQuestion[] };
}) => {
  if (!(await isFormAdmin(formId)))
    return { ok: false, error: "Only admins can edit forms" };

  const result = saveFormSchema.safeParse({ formId, data });
  if (!result.success) {
    return { ok: false, error: result.error.issues[0].message };
  }

  data = result.data.data;

  // New questions have a temporary "quest-..." id made in the browser
  // (createQuestion). Every other id is a real database id.
  const isNew = (id: string) => id.startsWith("quest-");
  // Ids of the existing questions still in the editor. Any question of this
  // form NOT in this list was deleted by the user (step 4b).
  const keptId = data.questions.filter((q) => !isNew(q.id)).map((q) => q.id);

  const errors = validateQuestion(data.questions);
  if (Object.keys(errors).length > 0) {
    // Same message the editor shows on the question card
    return { ok: false, error: Object.values(errors)[0] };
  }

  // Trim options and remove duplicates ("Yes", "Yes " → "Yes").
  // A Set only keeps unique values; [...set] turns it back into an array.
  const questionWithUniqeOptions = data.questions.map((question) => {
    if (CHOICE_TYPE.includes(question.type)) {
      return {
        ...question,
        options: [...new Set(question.options.map((o) => o.trim()))],
      };
    } else return question;
  });

  try {
    const [form] = await prisma.$transaction(
      [
        prisma.form.update({
          where: { id: formId },
          data: {
            title: data.title,
          },
        }),
        // 4b. Soft delete: set deletedAt instead of deleting the row, so the
        // answers already given to that question stay in the database
        // (the submissions table shows them as "(Deleted)").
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
        // 4c. One query per question. `index` becomes its position, so the
        // order on screen is the order saved.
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
          // New → create it with its options.
          // Existing → update it; its options are simply replaced
          // (delete all + create again), simpler than comparing them.
          // `formId` in the where: nobody can edit another form's question
          // by sending its id.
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
        // Every query is a round trip to Neon, so big forms need more than
        // the default 5s or the whole save is rolled back
      ],
      { timeout: 30_000 },
    );
    revalidatePath(`/organizations/${form.organizationId}/forms`);
    return { ok: true, data: await getFormById(formId) };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not save your form" };
  }
};

export const saveSubmission = async (
  formId: string,
  answers_: Record<string, string | string[]>,
) => {
  if (answers_[H_POT]) return { ok: true };
  const duration = Number(answers_[OPENED_AT]);
  if (!duration || duration < 3000) return { ok: true };

  const blocked = await isRateLimited(formId);
  if (blocked)
    return { ok: false, error: "Too many attempts, please try again later" };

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

    publishSubmissionCreated(form.organizationId);

    return { ok: true };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not save your response" };
  }
};

export const getFormResponses = async (formId: string, filterDate: string) => {
  if (!(await isFormMember(formId))) return null; // any member can view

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
      organizationId: form.organizationId,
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
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: { formId: true },
  });
  if (!submission) return false;
  if (!(await isFormAdmin(submission.formId))) return false;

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
