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
import { getCurrentUserId, isOrganizationMember } from "@/lib/auth";
import { requireAdmin } from "@/lib/permissions";
import { H_POT, OPENED_AT } from "@/lib/constants";
import { isRateLimited } from "../rate-limit/rateLimiter";
import { publishSubmissionCreated } from "../events/submission.events";
import {
  getRecipientUserIds,
  Notify,
  type NotifyInput,
} from "../services/notification.service";

type Access = { userId: string; role: OrganizationRole } | null;

const getAccess = async (organizationId: string): Promise<Access> => {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const member = await prisma.orgMember.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
    select: { role: true },
  });
  return member ? { userId, role: member.role } : null;
};

const getFormOrgId = async (formId: string) => {
  const form = await prisma.form.findUnique({
    where: { id: formId },
    select: { organizationId: true },
  });
  return form?.organizationId ?? null;
};

const isFormMember = async (formId: string) => {
  const orgId = await getFormOrgId(formId);
  return orgId !== null && (await getAccess(orgId)) !== null;
};

const isFormAdmin = async (formId: string) => {
  const orgId = await getFormOrgId(formId);
  if (!orgId) return false;
  return (await requireAdmin(orgId)).success;
};

async function notifyOrganization(
  organizationId: string,
  type: NotifyInput["type"],
  title: string,
  message: string,
  href: string,
  except?: string,
) {
  try {
    const recipientUserIds = await getRecipientUserIds(organizationId, except);

    await Notify({
      type,
      organizationId,
      recipientUserIds,
      title: title || "Untitled",
      message,
      href,
    });
  } catch (error) {
    console.error("Could not create notifications:", error);
  }
}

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
    if (!(await getAccess(orgId))) return [];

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
      createdAt: form.createdAt.toISOString(),
      totalPages,
      totalForms,
    }));
  } catch (error) {
    console.log(error);
    return [];
  }
};

export async function getRecentFormsForOrganization(organizationId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return [];

  const organization = await isOrganizationMember(userId, organizationId);

  if (!organization) return [];

  return prisma.form.findMany({
    where: { organizationId },
    orderBy: { updatedAt: "desc" },
    take: 5,
    select: {
      id: true,
      title: true,
      status: true,
    },
  });
}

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
    await notifyOrganization(
      form.organizationId,
      "FORM_DELETED",
      "Form deleted",
      `${form.title || "Untitled form"} was deleted.`,
      `/organizations/${form.organizationId}/forms`,
      (await getCurrentUserId()) ?? undefined,
    );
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
    await notifyOrganization(
      f.organizationId,
      "FORM_UPDATED",
      "Form status updated",
      `${f.title || "Untitled form"} is now ${newStatus.toLowerCase()}.`,
      `/organizations/${f.organizationId}/forms/${f.id}/edit`,
      (await getCurrentUserId()) ?? undefined,
    );
    return f.updatedAt;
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
  if (!admin.success) return { status: false, form: null };
  const userId = admin.data.userId;
  try {
    const form = await prisma.form.create({
      data: {
        organizationId: orgId,
        createdById: userId,
        title: "",
      },
    });
    await notifyOrganization(
      orgId,
      "FORM_CREATED",
      "New form created",
      "A new draft form was created.",
      `/organizations/${orgId}/forms/${form.id}/edit`,
      userId,
    );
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
    if (form && !(await getAccess(form.organizationId))) {
      if (needAuth || form.status === "DRAFT") return null;
    }
    return form;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const updateFormInsight = async (formId: string) => {
  try {
    const form = await prisma.form.findFirst({
      where: { id: formId, status: "PUBLISHED" },
      select: { id: true },
    });

    if (!form || (await isRateLimited(`insight-${formId}`))) return;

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
  expectedUpdatedAt,
}: {
  formId: string;
  data: { title: string; questions: EditableQuestion[] };
  expectedUpdatedAt?: Date;
}) => {
  if (!(await isFormAdmin(formId)))
    return { ok: false, error: "Only admins can edit forms" };

  const result = saveFormSchema.safeParse({ formId, data });
  if (!result.success) {
    return { ok: false, error: result.error.issues[0].message };
  }

  data = result.data.data;

  const isNew = (id: string) => id.startsWith("quest-");
  const keptId = data.questions.filter((q) => !isNew(q.id)).map((q) => q.id);

  const errors = validateQuestion(data.questions);
  if (Object.keys(errors).length > 0) {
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
    const [form] = await prisma.$transaction(
      [
        prisma.form.update({
          where: { id: formId, updatedAt: expectedUpdatedAt },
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
      ],
      { timeout: 30_000 },
    );
    revalidatePath(`/organizations/${form.organizationId}/forms`);
    await notifyOrganization(
      form.organizationId,
      "FORM_UPDATED",
      "Form updated",
      `${form.title || "Untitled form"} was updated.`,
      `/organizations/${form.organizationId}/forms/${form.id}/edit`,
      (await getCurrentUserId()) ?? undefined,
    );
    return { ok: true, data: await getFormById(formId) };
  } catch (error) {
    if ((error as { code?: string }).code === "P2025")
      return {
        ok: false,
        error: "Another admin changed this form. Refresh to see their changes.",
      };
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
  if (!duration || duration < 1000) return { ok: true };

  const result = submissionSchema.safeParse({ answers: answers_ });
  if (!result.success) {
    return { ok: false, error: "Some of your responses are wrong" };
  }

  const blocked = await isRateLimited(formId);
  if (blocked)
    return { ok: false, error: "Too many attempts, please try again later" };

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
    await notifyOrganization(
      form.organizationId,
      "SUBMISSION_RECEIVED",
      "New submission received",
      `${form.title} received a new submission.`,
      `/organizations/${form.organizationId}/forms/${form.id}/submissions`,
    );

    return { ok: true };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not save your response" };
  }
};

export const getFormResponses = async (formId: string, filterDate: string) => {
  if (!(await isFormMember(formId))) return null;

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
            where: { OR: [{ deletedAt: null }, { answers: { some: {} } }] },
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
    select: {
      formId: true,
      form: { select: { organizationId: true, title: true } },
    },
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
    publishSubmissionCreated(submission.form.organizationId);
    await notifyOrganization(
      submission.form.organizationId,
      "SUBMISSION_DELETED",
      "Submission deleted",
      `A submission was deleted from ${submission.form.title}.`,
      `/organizations/${submission.form.organizationId}/forms/${submission.formId}/submissions`,
      (await getCurrentUserId()) ?? undefined,
    );
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};
