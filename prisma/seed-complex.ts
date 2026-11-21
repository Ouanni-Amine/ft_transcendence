// Adds 5 bigger forms (every question type, many options, real answers)
// to an organization, dated today.
// Run with: npx tsx prisma/seed-complex.ts <organizationId> <userId>
//
// Safe to run many times: a form is skipped if its title already exists.

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type { FormStatus, QuestionType } from "../src/generated/prisma/enums";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// Usage: npx tsx prisma/seed-complex.ts <organizationId> <userId>
// (IDs change after a database reset, so they are passed in, not hardcoded)
const [ORG_ID, USER_ID] = process.argv.slice(2);
if (!ORG_ID || !USER_ID) {
  console.error("Usage: npx tsx prisma/seed-complex.ts <organizationId> <userId>");
  process.exit(1);
}
const CREATORS = [USER_ID];

type SeedQuestion = {
  type: QuestionType;
  label: string;
  required: boolean;
  placeholder?: string;
  options?: string[];
};

type SeedForm = {
  title: string;
  status: FormStatus;
  submissions: number;
  questions: SeedQuestion[];
};

const FORMS: SeedForm[] = [
  {
    title: "Annual Tech Conference Registration",
    status: "PUBLISHED",
    submissions: 18,
    questions: [
      { type: "TEXT", label: "Full name", required: true, placeholder: "Jane Doe" },
      { type: "EMAIL", label: "Work email", required: true, placeholder: "jane@company.com" },
      { type: "TEXT", label: "Company", required: false, placeholder: "Acme Inc." },
      { type: "SELECT", label: "Ticket type", required: true, options: ["Student", "Standard", "VIP", "Speaker"] },
      { type: "DATE", label: "Arrival date", required: true },
      { type: "CHECKBOX", label: "Workshops you want to join", required: false, options: ["Intro to AI", "Kubernetes in practice", "Design systems", "Web security", "Rust for beginners"] },
      { type: "RADIO", label: "T-shirt size", required: true, options: ["XS", "S", "M", "L", "XL"] },
      { type: "RADIO", label: "Dietary preference", required: false, options: ["None", "Vegetarian", "Vegan", "Gluten-free"] },
      { type: "NUMBER", label: "Years of experience", required: false, placeholder: "3" },
      { type: "TEXTAREA", label: "Anything we should know?", required: false, placeholder: "Accessibility needs, questions..." },
    ],
  },
  {
    title: "Customer Satisfaction Survey 2026",
    status: "PUBLISHED",
    submissions: 25,
    questions: [
      { type: "EMAIL", label: "Email (optional)", required: false },
      { type: "RADIO", label: "How satisfied are you overall?", required: true, options: ["Very satisfied", "Satisfied", "Neutral", "Unsatisfied", "Very unsatisfied"] },
      { type: "NUMBER", label: "How likely are you to recommend us (0-10)?", required: true, placeholder: "8" },
      { type: "CHECKBOX", label: "Which features do you use?", required: true, options: ["Forms", "Analytics", "Notifications", "Team management", "Exports"] },
      { type: "SELECT", label: "How often do you use the product?", required: true, options: ["Daily", "Weekly", "Monthly", "Rarely"] },
      { type: "SELECT", label: "Your role", required: false, options: ["Developer", "Designer", "Manager", "Student", "Other"] },
      { type: "TEXTAREA", label: "What do you like most?", required: false },
      { type: "TEXTAREA", label: "What should we improve?", required: false },
    ],
  },
  {
    title: "Job Application - Frontend Developer",
    status: "PUBLISHED",
    submissions: 9,
    questions: [
      { type: "TEXT", label: "Full name", required: true },
      { type: "EMAIL", label: "Email", required: true },
      { type: "TEXT", label: "Portfolio or GitHub link", required: true, placeholder: "https://github.com/..." },
      { type: "NUMBER", label: "Years of React experience", required: true },
      { type: "CHECKBOX", label: "Technologies you know", required: true, options: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Testing (Jest/Vitest)", "GraphQL"] },
      { type: "RADIO", label: "Preferred work mode", required: true, options: ["On-site", "Hybrid", "Remote"] },
      { type: "DATE", label: "Earliest start date", required: true },
      { type: "SELECT", label: "How did you hear about us?", required: false, options: ["LinkedIn", "Friend", "Job board", "Our website"] },
      { type: "TEXTAREA", label: "Why do you want to join us?", required: true },
    ],
  },
  {
    title: "Team Offsite Planning",
    status: "DRAFT",
    submissions: 0,
    questions: [
      { type: "TEXT", label: "Your name", required: true },
      { type: "DATE", label: "Preferred date", required: true },
      { type: "CHECKBOX", label: "Activities you would enjoy", required: false, options: ["Hiking", "Escape room", "Cooking class", "Beach day", "Board games"] },
      { type: "RADIO", label: "Transport", required: true, options: ["I'll drive", "I need a ride", "Public transport"] },
      { type: "SELECT", label: "Room preference", required: false, options: ["Single", "Shared", "No preference"] },
      { type: "TEXTAREA", label: "Allergies or special needs", required: false },
    ],
  },
  {
    title: "Course Feedback - Web Development Bootcamp",
    status: "CLOSED",
    submissions: 14,
    questions: [
      { type: "TEXT", label: "Name (optional)", required: false },
      { type: "SELECT", label: "Which module did you finish last?", required: true, options: ["HTML & CSS", "JavaScript", "React", "Node.js", "Databases", "Final project"] },
      { type: "RADIO", label: "Pace of the course", required: true, options: ["Too slow", "Just right", "Too fast"] },
      { type: "NUMBER", label: "Hours per week you studied", required: false },
      { type: "CHECKBOX", label: "Most useful parts", required: false, options: ["Lectures", "Live coding", "Projects", "Code reviews", "Mentoring"] },
      { type: "RADIO", label: "Would you recommend this course?", required: true, options: ["Yes", "Maybe", "No"] },
      { type: "TEXTAREA", label: "Comments for the instructors", required: false },
    ],
  },
];

// Sample values used to fill the free-text answers
const NAMES = ["Sara Bennani", "Youssef Alami", "Imane Tazi", "Omar Idrissi", "Lina Haddad", "Karim Fassi", "Nora Chraibi", "Adam Berrada"];
const COMPANIES = ["Acme Inc.", "Globex", "Initech", "Umbrella Labs", "Stark Studio"];
const TEXTS = [
  "Great experience overall, keep it up!",
  "The interface is clean but a bit slow sometimes.",
  "I would love dark mode and better exports.",
  "Everything worked as expected.",
  "Support answered quickly, thank you.",
  "More examples in the docs would help.",
];

// Builds one answer row for a question, using `n` so each run gives the same data
const answerFor = (q: { id: string; type: QuestionType; label: string; options: { label: string }[] }, n: number) => {
  const opts = q.options.map((o) => o.label);
  const name = NAMES[n % NAMES.length];

  switch (q.type) {
    case "TEXT":
      if (/company/i.test(q.label)) return { value: COMPANIES[n % COMPANIES.length] };
      if (/link|github/i.test(q.label)) return { value: `https://github.com/${name.split(" ")[0].toLowerCase()}${n}` };
      return { value: name };
    case "EMAIL":
      return { value: `${name.split(" ")[0].toLowerCase()}${n}@example.com` };
    case "TEXTAREA":
      return { value: TEXTS[n % TEXTS.length] };
    case "NUMBER":
      return { valueNumber: /0-10/.test(q.label) ? (n * 3) % 11 : (n * 2) % 12 };
    case "DATE": {
      const d = new Date();
      d.setDate(d.getDate() + (n % 30));
      return { value: d.toISOString().slice(0, 10) };
    }
    case "SELECT":
    case "RADIO":
      return { value: opts[n % opts.length] };
    case "CHECKBOX":
      // 1 to 3 options per answer
      return { valueJson: opts.filter((_, i) => (i + n) % 3 === 0).slice(0, 3) };
  }
};

async function main() {
  const now = new Date();

  for (const [f, form] of FORMS.entries()) {
    const exists = await prisma.form.findFirst({
      where: { organizationId: ORG_ID, title: form.title },
    });
    if (exists) {
      console.log(`- skipped "${form.title}" (already exists)`);
      continue;
    }

    // 1. The form and its questions (with options)
    const created = await prisma.form.create({
      data: {
        title: form.title,
        status: form.status,
        publishedAt: form.status === "DRAFT" ? null : now,
        organizationId: ORG_ID,
        createdById: CREATORS[f % CREATORS.length],
        questions: {
          create: form.questions.map((q, position) => ({
            type: q.type,
            label: q.label,
            required: q.required,
            placeholder: q.placeholder,
            position,
            options: q.options
              ? { create: q.options.map((label, i) => ({ label, position: i })) }
              : undefined,
          })),
        },
      },
      include: { questions: { include: { options: true }, orderBy: { position: "asc" } } },
    });

    // 2. Submissions with an answer for every required question
    //    (optional ones are skipped every third time, like real people do)
    for (let s = 0; s < form.submissions; s++) {
      const answers = created.questions
        .filter((q, i) => q.required || (s + i) % 3 !== 0)
        .map((q, i) => ({ questionId: q.id, ...answerFor(q, s + i) }));

      await prisma.submission.create({
        data: {
          formId: created.id,
          submittedAt: new Date(now.getTime() - s * 20 * 60 * 1000), // every 20 min back
          answers: { create: answers },
        },
      });
    }

    console.log(`✔ "${form.title}" (${form.questions.length} questions, ${form.submissions} submissions)`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
