// Seed the database with demo data.
// Run with: npx prisma db seed
//
// Safe to run many times: users and the org use upsert, and a form
// is only created if no form with the same title exists in the org.

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type { FormStatus, QuestionType } from "../src/generated/prisma/enums";

type SeedForm = {
  title: string;
  description?: string;
  status: FormStatus;
  submissions: number;
  questions: {
    type: QuestionType;
    label: string;
    required: boolean;
    placeholder?: string;
    helpText?: string;
    options?: string[];
  }[];
};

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

  // 2b. Other users, all editors in the same organization
  const otherUsers = [
    { id: "2", name: "Sara Bennani", email: "sara@transcendence.test" },
    { id: "3", name: "Youssef Alami", email: "youssef@transcendence.test" },
    { id: "4", name: "Imane Tazi", email: "imane@transcendence.test" },
    { id: "5", name: "Omar Idrissi", email: "omar@transcendence.test" },
  ];

  for (const user of otherUsers) {
    await prisma.user.upsert({ where: { id: user.id }, update: {}, create: user });
    await prisma.orgMember.upsert({
      where: { userId_organizationId: { userId: user.id, organizationId: ORG_ID } },
      update: {},
      create: { userId: user.id, organizationId: ORG_ID, role: "EDITOR" },
    });
  }

  // 3. The forms (with their questions and some empty submissions)
  const forms: SeedForm[] = [
    {
      title: "Event Registration",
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
      status: "DRAFT" as const,
      submissions: 0,
      questions: [
        { type: "SELECT" as const, label: "How satisfied are you?", required: true, options: ["Very", "Somewhat", "Not at all"] },
        { type: "TEXTAREA" as const, label: "What can we improve?", required: false },
      ],
    },
    {
      title: "Engineering Bug Report",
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
      status: "PUBLISHED" as const,
      submissions: 3,
      questions: [
        { type: "TEXT" as const, label: "Your name", required: true },
        { type: "CHECKBOX" as const, label: "Topics you are interested in", required: false, options: ["Design", "Backend", "DevOps"] },
        { type: "DATE" as const, label: "Preferred date", required: false },
      ],
    },
    {
      // A realistic form that uses every question type, for testing the editor
      title: "Tech Conference 2027 Registration",
      description: "Register for our annual tech conference in Casablanca, 12–13 March 2027. It only takes 3 minutes.",
      status: "DRAFT" as const,
      submissions: 0,
      questions: [
        { type: "TEXT", label: "Full name", required: true, placeholder: "e.g. Sara Bennani" },
        { type: "EMAIL", label: "Email address", required: true, placeholder: "you@example.com", helpText: "We'll send your ticket to this address." },
        { type: "TEXT", label: "Company or school", required: false },
        { type: "RADIO", label: "Which ticket do you want?", required: true, options: ["Student (free)", "Standard", "VIP (includes dinner)"] },
        { type: "CHECKBOX", label: "Which tracks interest you?", required: true, helpText: "Pick as many as you like.", options: ["Web development", "AI & machine learning", "Cloud & DevOps", "Cybersecurity", "Product design"] },
        { type: "SELECT", label: "How many years of experience do you have?", required: false, options: ["Less than 1 year", "1–3 years", "3–5 years", "More than 5 years"] },
        { type: "NUMBER", label: "How many workshops will you attend?", required: false, placeholder: "0–4", helpText: "Each workshop has 30 seats." },
        { type: "DATE", label: "Which day will you arrive?", required: false },
        { type: "SELECT", label: "T-shirt size", required: false, options: ["XS", "S", "M", "L", "XL", "XXL"] },
        { type: "TEXTAREA", label: "Any dietary restrictions or accessibility needs?", required: false, placeholder: "Tell us anything that helps us host you well." },
        { type: "FILE", label: "Upload your student card (students only)", required: false, helpText: "PDF or image, max 5 MB." },
      ],
    },
  ];

  for (const form of forms) {
    // Skip it if it already exists (forms have no unique field to upsert on)
    const exists = await prisma.form.findFirst({ where: { organizationId: ORG_ID, title: form.title } });
    if (exists) continue;

    await prisma.form.create({
      data: {
        title: form.title,
        description: form.description,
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
            placeholder: question.placeholder,
            helpText: question.helpText,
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

  // 4. Generated forms, so the list has 100 forms in total
  const topics = ["Hackathon", "Team Lunch", "Club Membership", "Course Evaluation", "Volunteer", "Job Application", "Newsletter", "Customer Support", "Room Booking", "Conference"];
  const kinds = ["Registration", "Survey", "Feedback", "Sign-up", "Request"];
  const statuses = ["DRAFT", "PUBLISHED", "CLOSED"] as const;
  const creators = [USER_ID, ...otherUsers.map((u) => u.id)];

  const GENERATED_COUNT = 100 - forms.length;

  for (let i = 1; i <= GENERATED_COUNT; i++) {
    // Use the index to pick values, so every run gives the same data
    const title = `${topics[i % topics.length]} ${kinds[i % kinds.length]} #${i}`;
    const status = statuses[i % statuses.length];
    const daysAgo = i; // form 1 = updated 1 day ago, form 96 = 96 days ago
    const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

    const exists = await prisma.form.findFirst({ where: { organizationId: ORG_ID, title } });
    if (exists) continue;

    await prisma.form.create({
      data: {
        title,
        status,
        publishedAt: status === "DRAFT" ? null : date,
        createdAt: date,
        updatedAt: date,
        organizationId: ORG_ID,
        createdById: creators[i % creators.length],
        questions: {
          create: [
            { type: "TEXT", label: "Your name", required: true, position: 0 },
            { type: "EMAIL", label: "Email address", required: false, position: 1 },
          ],
        },
        // Drafts have no responses; others get between 0 and 19
        submissions: {
          create: Array.from({ length: status === "DRAFT" ? 0 : (i * 7) % 20 }, () => ({})),
        },
      },
    });
  }

  console.log(`✔ ${GENERATED_COUNT} generated forms`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
