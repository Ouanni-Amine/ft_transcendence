import "server-only";

import { addUtcDays, type ResolvedAnalyticsFilters } from "@/schemas/analytics.schema";
import { prisma } from "@/lib/prisma"
import { Prisma } from "@/generated/prisma/client";

export type DashboardAnalyticsInput = {
    organizationId: string;
    filters: ResolvedAnalyticsFilters;
}

type ResponseBucketRow = {
  bucket: Date;
  count: number;
};

export type ResponseSummary = {
  currentResponses: number;
  previousResponses: number;
  percentChange: number | null;
  averageResponsesPerDay: number;
}

export type FormActivity = {
  id: string;
  title: string;
  responseCount: number;
  lastResponseAt: Date | null;
};

export type FormsSummary = {
  activeFormsCount: number;
  totalFormsCount: number;
  topForms: FormActivity[];
};

export type FileSummary = {
  fileCount: number;
  totalSizeBytes: number;
};

export type LatestSubmission = {
  id: string;
  formId: string;
  formTitle: string;
  submittedAt: Date;
};

export async function countSubmissions(
  organizationId: string,
  formId: string | null,
  from: Date,
  to: Date
) {
  return prisma.submission.count({
    where: {
      form: formId ? {id: formId, organizationId} : {organizationId},
      submittedAt: {
        gte: from,
        lt: to,
      }
    }
  })
}

export async function getSubmissionsSummary(input: DashboardAnalyticsInput): Promise<ResponseSummary> {
    const {organizationId, filters} = input;
    
    const currentResponses = await countSubmissions(organizationId, filters.formId, filters.from, filters.to);
    const previousFrom = addUtcDays(filters.from, -filters.dayCount);

    const previousResponses = await countSubmissions(organizationId, filters.formId, previousFrom, filters.from)

    const percentChange = previousResponses === 0 ? null : Math.round(((currentResponses - previousResponses) / previousResponses) * 100);

    const averageResponsesPerDay = Number((currentResponses / filters.dayCount).toFixed(1));

    return {currentResponses, previousResponses, percentChange, averageResponsesPerDay};
}

export async function getFormActivity(input: DashboardAnalyticsInput): Promise<FormActivity[]> {
  const {organizationId, filters} = input;
  const formWhere = filters.formId
    ? { id: filters.formId, organizationId }
    : { organizationId };

  const forms = await prisma.form.findMany({
    where: formWhere,
    select: {
      id: true,
      title: true,

      _count: {
        select: {
          submissions: {
              where: {
                submittedAt: {
                  gte: filters.from,
                  lt: filters.to
                }
              }
          }
        }
      },

      submissions: {
        where: {
          submittedAt: {
            gte: filters.from,
            lt: filters.to
          }
        },
        orderBy: {
          submittedAt: "desc",
        },
        take: 1,
        select: {
          submittedAt: true,
        },
      }
    }
  })
  return forms.map((form) => ({
    id: form.id,
    title: form.title,
    responseCount: form._count.submissions,
    lastResponseAt: form.submissions[0]?.submittedAt ?? null,
  }))
}

export function getFormsSummary(
  forms: FormActivity[]
): FormsSummary {
  const activeForms = forms.filter((form) => form.responseCount > 0);

  const topForms = [...activeForms]
    .sort((firstForm, secondForm) => {
      return secondForm.responseCount - firstForm.responseCount;
    })
    .slice(0, 5);

  return {
    activeFormsCount: activeForms.length,
    totalFormsCount: forms.length,
    topForms,
  };
}

export async function getFileSummary(
  input: DashboardAnalyticsInput
): Promise<FileSummary> {
    const { organizationId, filters } = input;

    const formWhere = filters.formId
    ? { id: filters.formId, organizationId }
    : { organizationId };

    const result = await prisma.fileAsset.aggregate({
      where: {
        form: formWhere,
        answerId: {
          not: null 
        },
        createdAt: {
          gte: filters.from,
          lt: filters.to,
        }
      },

      _count: {
        _all: true,
      },

      _sum: {
        sizeBytes: true,
      }
    })

  return {
    fileCount: result._count._all,
    totalSizeBytes: result._sum.sizeBytes ?? 0,
  };
}

export async function getLatestSubmissions(
  input: DashboardAnalyticsInput
): Promise<LatestSubmission[]> {
  const { organizationId, filters } = input;

  const formWhere = filters.formId
    ? { id: filters.formId, organizationId }
    : { organizationId };

  const submissions = await prisma.submission.findMany({
    where: {
      form: formWhere,
    },
    orderBy: {
      submittedAt: "desc",
    },
    take: 5,
    select: {
      id: true,
      submittedAt: true,
      form: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  return submissions.map((submission) => ({
    id: submission.id,
    formId: submission.form.id,
    formTitle: submission.form.title,
    submittedAt: submission.submittedAt,
  }));
}

export async function getSubmissionBuckets(
  input: DashboardAnalyticsInput
): Promise<ResponseBucketRow[]> {
  const { organizationId, filters } = input;
  const { formId, from, to, bucket } = filters;

  const formFilter = formId
    ? Prisma.sql`AND s."formId" = ${formId}`
    : Prisma.empty;

  const buckets = await prisma.$queryRaw<ResponseBucketRow[]>(Prisma.sql`
    SELECT
      date_trunc(${bucket}, s."submittedAt") AS bucket,
      count(*)::int AS count
    FROM "Submission" AS s
    JOIN "Form" AS f ON f.id = s."formId"
    WHERE f."organizationId" = ${organizationId}
      AND s."submittedAt" >= ${from}
      AND s."submittedAt" < ${to}
      ${formFilter}
    GROUP BY 1
    ORDER BY 1
  `);

  return buckets;
}