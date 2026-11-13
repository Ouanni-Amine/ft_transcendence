"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Link2, MoreHorizontal, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FormStatusBadge } from "@/components/layout/FormStatusBadge";

// ---------------------------------------------------------------------------
// Types + dummy data (will be replaced by data from the database later)
// ---------------------------------------------------------------------------

type FormStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

type FormItem = {
  id: string;
  title: string;
  slug: string;
  status: FormStatus;
  responses: number;
  createdBy: string;
  updatedAt: string; // already formatted, e.g. "2 hours ago"
};

const DUMMY_FORMS: FormItem[] = [
  { id: "1", title: "Event Registration", slug: "event-registration", status: "PUBLISHED", responses: 128, createdBy: "Ahmed Errami", updatedAt: "2 hours ago" },
  { id: "2", title: "Product Feedback Survey", slug: "product-feedback", status: "DRAFT", responses: 0, createdBy: "Sara Bennani", updatedAt: "Yesterday" },
  { id: "3", title: "Engineering Bug Report", slug: "bug-report", status: "CLOSED", responses: 42, createdBy: "Ahmed Errami", updatedAt: "3 days ago" },
  { id: "4", title: "Workshop Sign-up", slug: "workshop-signup", status: "PUBLISHED", responses: 17, createdBy: "Youssef Alami", updatedAt: "Last week" },
];

// Tabs at the top of the list
const FILTERS = [
  { label: "All", value: "ALL" },
  { label: "Drafts", value: "DRAFT" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Closed", value: "CLOSED" },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

// What the "change status" menu item does for each status
const NEXT_STATUS: Record<FormStatus, { label: string; status: FormStatus }> = {
  DRAFT: { label: "Publish", status: "PUBLISHED" },
  PUBLISHED: { label: "Close", status: "CLOSED" },
  CLOSED: { label: "Reopen", status: "PUBLISHED" },
};

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function FormsPage() {
  const [forms, setForms] = useState<FormItem[]>(DUMMY_FORMS);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");

  // Forms shown on screen = filtered by tab + search text
  const visibleForms = forms.filter((form) => {
    const matchesFilter = filter === "ALL" || form.status === filter;
    const matchesSearch = form.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // --- Actions (only change local state for now) ---------------------------

  function createForm() {
    const newForm: FormItem = {
      id: String(Date.now()),
      title: "Untitled form",
      slug: `untitled-${Date.now()}`,
      status: "DRAFT",
      responses: 0,
      createdBy: "You",
      updatedAt: "Just now",
    };
    setForms([newForm, ...forms]);
    // Later: create in the database, then redirect to /forms/[id]/edit
  }

  function changeStatus(id: string, status: FormStatus) {
    setForms(forms.map((form) => (form.id === id ? { ...form, status, updatedAt: "Just now" } : form)));
  }

  function deleteForm(id: string) {
    if (!confirm("Delete this form and all its responses?")) return;
    setForms(forms.filter((form) => form.id !== id));
  }

  function copyLink(slug: string) {
    navigator.clipboard.writeText(`${window.location.origin}/f/${slug}`);
  }

  // --- UI ------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Forms</h1>
          <p className="text-sm text-muted-foreground">
            {forms.length} forms in your organization
          </p>
        </div>
        <Button onClick={createForm}>
          <Plus className="size-4" />
          New form
        </Button>
      </div>

      {/* Filters + search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1">
          {FILTERS.map((item) => (
            <Button
              key={item.value}
              size="sm"
              variant={filter === item.value ? "secondary" : "ghost"}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search forms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Empty state OR list */}
      {visibleForms.length === 0 ? (
        <EmptyState hasForms={forms.length > 0} onCreate={createForm} />
      ) : (
        <div className="divide-y rounded-lg border">
          {visibleForms.map((form) => (
            <FormRow
              key={form.id}
              form={form}
              onChangeStatus={changeStatus}
              onDelete={deleteForm}
              onCopyLink={copyLink}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// One row in the list
// ---------------------------------------------------------------------------

function FormRow({
  form,
  onChangeStatus,
  onDelete,
  onCopyLink,
}: {
  form: FormItem;
  onChangeStatus: (id: string, status: FormStatus) => void;
  onDelete: (id: string) => void;
  onCopyLink: (slug: string) => void;
}) {
  const next = NEXT_STATUS[form.status];

  return (
    <div className="flex items-center gap-4 px-4 py-3 hover:bg-accent/50">
      {/* Title + info */}
      <div className="min-w-0 flex-1">
        <Link href={`/forms/${form.id}/edit`} className="font-medium hover:underline">
          {form.title}
        </Link>
        <p className="truncate text-sm text-muted-foreground">
          {form.createdBy} · Updated {form.updatedAt}
        </p>
      </div>

      {/* Responses (hidden on small screens) */}
      <p className="hidden w-28 text-sm text-muted-foreground sm:block">
        {form.responses} responses
      </p>

      <FormStatusBadge status={form.status} />

      {/* "⋯" menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Form actions">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/forms/${form.id}/edit`}>
              <Pencil className="size-4" />
              Edit
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onChangeStatus(form.id, next.status)}>
            <FileText className="size-4" />
            {next.label}
          </DropdownMenuItem>
          {form.status === "PUBLISHED" && (
            <DropdownMenuItem onSelect={() => onCopyLink(form.slug)}>
              <Link2 className="size-4" />
              Copy link
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => onDelete(form.id)}>
            <Trash2 className="size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shown when there is nothing to display
// ---------------------------------------------------------------------------

function EmptyState({ hasForms, onCreate }: { hasForms: boolean; onCreate: () => void }) {
  // hasForms = true  → forms exist, but the filter/search hides them all
  // hasForms = false → the organization has no forms at all
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
      <FileText className="size-8 text-muted-foreground" />
      <p className="font-medium">{hasForms ? "No forms match your search" : "No forms yet"}</p>
      {!hasForms && (
        <Button onClick={onCreate}>
          <Plus className="size-4" />
          Create your first form
        </Button>
      )}
    </div>
  );
}
