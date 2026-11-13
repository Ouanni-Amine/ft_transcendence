"use client";

// ---------------------------------------------------------------------------
// Types (same names as the Prisma schema)
// ---------------------------------------------------------------------------

type FormStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

type QuestionType =
  | "TEXT"
  | "TEXTAREA"
  | "EMAIL"
  | "NUMBER"
  | "DATE"
  | "SELECT"
  | "RADIO"
  | "CHECKBOX"
  | "FILE";

type Question = {
  id: string;
  type: QuestionType;
  label: string;
  required: boolean;
  options: string[]; // only used by SELECT, RADIO and CHECKBOX
};

// ---------------------------------------------------------------------------
// Dummy data (will come from the database later)
// ---------------------------------------------------------------------------

const DUMMY_FORM: { title: string; description: string; status: FormStatus; questions: Question[] } = {
  title: "Event Registration",
  description: "Sign up for our next event.",
  status: "DRAFT",
  questions: [
    { id: "q1", type: "TEXT", label: "Full name", required: true, options: [] },
    { id: "q2", type: "EMAIL", label: "Email address", required: true, options: [] },
    { id: "q3", type: "RADIO", label: "Which session will you attend?", required: false, options: ["Morning", "Afternoon"] },
  ],
};

export default function EditFormPage() {
  console.log(DUMMY_FORM);
  return <div>Edit form</div>;
}
