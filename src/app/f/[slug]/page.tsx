"use client";

// ---------------------------------------------------------------------------
// Types (same names as the Prisma schema)
// ---------------------------------------------------------------------------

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
  options: string[]; // only for SELECT, RADIO, CHECKBOX
};

// ---------------------------------------------------------------------------
// Dummy data (will come from the database, found by the slug in the URL)
// ---------------------------------------------------------------------------

const DUMMY_FORM: { title: string; description: string; questions: Question[] } = {
  title: "Event Registration",
  description: "Sign up for our next event.",
  questions: [
    { id: "q1", type: "TEXT", label: "Full name", required: true, options: [] },
    { id: "q2", type: "EMAIL", label: "Email address", required: true, options: [] },
    { id: "q3", type: "NUMBER", label: "How many guests?", required: false, options: [] },
    { id: "q4", type: "DATE", label: "Preferred date", required: false, options: [] },
    { id: "q5", type: "RADIO", label: "Which session will you attend?", required: true, options: ["Morning", "Afternoon"] },
    { id: "q6", type: "CHECKBOX", label: "Topics you are interested in", required: false, options: ["Design", "Backend", "DevOps"] },
    { id: "q7", type: "SELECT", label: "T-shirt size", required: false, options: ["S", "M", "L", "XL"] },
    { id: "q8", type: "TEXTAREA", label: "Anything else?", required: false, options: [] },
    { id: "q9", type: "FILE", label: "Upload your CV", required: false, options: [] },
  ],
};

export default function SubmitFormPage() {
  console.log(DUMMY_FORM);
  return <div>Submit form</div>;
}
