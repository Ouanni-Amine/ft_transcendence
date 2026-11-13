"use client";

import { FormItem } from "@/server/actions/form.actions";

const DUMMY_FORMS: FormItem[] = [
  { id: "1", title: "Event Registration", slug: "event-registration", status: "PUBLISHED", responses: 128, createdBy: "Ahmed Errami", updatedAt: "2 hours ago" },
  { id: "2", title: "Product Feedback Survey", slug: "product-feedback", status: "DRAFT", responses: 0, createdBy: "Sara Bennani", updatedAt: "Yesterday" },
  { id: "3", title: "Engineering Bug Report", slug: "bug-report", status: "CLOSED", responses: 42, createdBy: "Ahmed Errami", updatedAt: "3 days ago" },
  { id: "4", title: "Workshop Sign-up", slug: "workshop-signup", status: "PUBLISHED", responses: 17, createdBy: "Youssef Alami", updatedAt: "Last week" },
];

export default function FormsPage() {
  console.log(DUMMY_FORMS);
  return <div>Forms</div>;
}
