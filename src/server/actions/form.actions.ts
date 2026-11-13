import { Form } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type FormItem = Pick<Form, "id" | "title" | "slug" | "status"> & {
  responses: number;
  createdBy: string;
  updatedAt: string;
};

export const getFormsByOrg = async (orgId: string): Promise<FormItem[]> => {
  const forms = await prisma.form.findMany({
    where: { organizationId: orgId },
    orderBy: { updatedAt: "desc" },
    include: {
      createdBy: { select: { name: true } },
      _count: { select: { submissions: true } },
    },
  });

  return forms.map((form) => ({
    id: form.id,
    title: form.title,
    slug: form.slug,
    status: form.status,
    responses: form._count.submissions,
    createdBy: form.createdBy?.name ?? "Unkown",
    updatedAt: form.updatedAt.toDateString(),
  }));
};