import type { FormsStatusWithAll } from "@/components/forms/FormList";
import type { Form } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type FormItem = Pick<Form, "id" | "title" | "slug" | "status"> & {
  responses: number;
  createdBy: string;
  updatedAt: string;
  totalPages: number; // number of pages for the current filters
};

const PAGE_SIZE = 10;

export const getFormsByOrg = async ({orgId, status = "ALL", q = "", page = 1} : {orgId:string, page: number, status:FormsStatusWithAll, q:string}): Promise<FormItem[]> => {
  // Same filters for the list and the count, so the page numbers match the list
  const where = {
    organizationId: orgId,
    status: status === "ALL" ? undefined : status,
    title: { contains: q, mode: "insensitive" as const },
  };

  const forms = await prisma.form.findMany({
    where,
    skip: (page - 1) * PAGE_SIZE, // page 1 → skip 0, page 2 → skip 10
    take: PAGE_SIZE,
    orderBy: { updatedAt: "desc" },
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
    slug: form.slug,
    status: form.status,
    responses: form._count.submissions,
    createdBy: form.createdBy?.name ?? "Unknown",
    updatedAt: form.updatedAt.toDateString(),
    totalPages,
  }));
};