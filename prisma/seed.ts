// Seed the database with demo data.
// Run with: npx prisma db seed
//
// Safe to run many times: it uses upsert, so existing rows are kept
// and nothing is duplicated.

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

// We create our own client here: src/lib/prisma.ts uses "server-only",
// which only works inside Next.js.
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const USER_ID = "1";
const ORG_ID = "1";

async function main() {
  // 1. The user and the organization (forms need both to exist)
  await prisma.user.upsert({
    where: { id: USER_ID },
    update: {},
    create: { id: USER_ID, email: "demo@transcendence.test", name: "Demo User" },
  });

  await prisma.organization.upsert({
    where: { id: ORG_ID },
    update: {},
    create: { id: ORG_ID, name: "Transcendence Studio" },
  });

  // 2. Make the user an admin of the organization
  await prisma.orgMember.upsert({
    where: { userId_organizationId: { userId: USER_ID, organizationId: ORG_ID } },
    update: {},
    create: { userId: USER_ID, organizationId: ORG_ID, role: "ADMIN" },
  });

  // 3. The forms (with their questions and some empty submissions)
  const forms = [
    {
      title: "Event Registration",
      slug: "event-registration",
      status: "PUBLISHED" as const,
      submissions: 12,
      questions: [
        { type: "TEXT" as const, label: "Full name", required: true },
        { type: "EMAIL" as const, label: "Email address", required: true },
        { type: "RADIO" as const, label: "Which session will you attend?", required: true, options: ["Morning", "Afternoon"] },
      ],
    },
    {
      title: "Product Feedback Survey",
      slug: "product-feedback",
      status: "DRAFT" as const,
      submissions: 0,
      questions: [
        { type: "SELECT" as const, label: "How satisfied are you?", required: true, options: ["Very", "Somewhat", "Not at all"] },
        { type: "TEXTAREA" as const, label: "What can we improve?", required: false },
      ],
    },
    {
      title: "Engineering Bug Report",
      slug: "bug-report",
      status: "CLOSED" as const,
      submissions: 5,
      questions: [
        { type: "TEXT" as const, label: "Bug title", required: true },
        { type: "TEXTAREA" as const, label: "Steps to reproduce", required: true },
        { type: "FILE" as const, label: "Screenshot", required: false },
      ],
    },
    {
      title: "Workshop Sign-up",
      slug: "workshop-signup",
      status: "PUBLISHED" as const,
      submissions: 3,
      questions: [
        { type: "TEXT" as const, label: "Your name", required: true },
        { type: "CHECKBOX" as const, label: "Topics you are interested in", required: false, options: ["Design", "Backend", "DevOps"] },
        { type: "DATE" as const, label: "Preferred date", required: false },
      ],
    },
  ];

  for (const form of forms) {
    await prisma.form.upsert({
      where: { slug: form.slug },
      update: {},
      create: {
        title: form.title,
        slug: form.slug,
        status: form.status,
        publishedAt: form.status === "DRAFT" ? null : new Date(),
        organizationId: ORG_ID,
        createdById: USER_ID,

        // Create the questions at the same time (nested create)
        questions: {
          create: form.questions.map((question, index) => ({
            type: question.type,
            label: question.label,
            required: question.required,
            position: index,
            options: {
              create: (question.options ?? []).map((label, i) => ({ label, position: i })),
            },
          })),
        },

        // Empty submissions, just so the "responses" count is not 0
        submissions: {
          create: Array.from({ length: form.submissions }, () => ({})),
        },
      },
    });

    console.log(`✔ ${form.title}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
