"use client";

import { Form } from "@/generated/prisma/client";
import { ArrowDown, ArrowLeft, ArrowUp, Pen, Trash } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "../ui/button";
import { useState } from "react";
import { Input } from "../ui/input";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "../ui/switch";
import { cn } from "@/lib/utils";

const d = [
  "TEXT",
  "TEXTAREA",
  "EMAIL",
  "NUMBER",
  "DATE",
  "SELECT",
  "RADIO",
  "CHECKBOX",
  "FILE",
];

export function NativeSelectDemo() {
  return (
    <NativeSelect>
      {d.map((e) => {
        return (
          <NativeSelectOption key={e} value={e}>{e.toLowerCase()}</NativeSelectOption>
        );
      })}
    </NativeSelect>
  );
}

// Text you can click and edit in place (like Notion or Google Forms).
// It looks like normal text; hovering shows a soft background and a pen,
// clicking focuses it, Enter / Escape / clicking away finishes.
const EditableText = ({
  value,
  onChange,
  placeholder,
  className,
  isTextarea = false,
  label,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  isTextarea?: boolean;
  label: string; // read by screen readers, e.g. "Form title"
}) => {
  // Same look for the input and the textarea
  const fieldClasses = cn(
    "w-full resize-none rounded-md bg-transparent px-2 py-1 pr-8 outline-none transition-colors",
    "field-sizing-content", // grows with the text (no rows/cols math needed)
    "placeholder:text-muted-foreground/60",
    "hover:bg-muted/60 focus:bg-muted/60 focus:ring-2 focus:ring-ring/30",
    className,
  );

  return (
    <div className="group relative -mx-2">
      {isTextarea ? (
        <textarea
          rows={1}
          value={value}
          placeholder={placeholder}
          className={fieldClasses}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") e.currentTarget.blur();
          }}
        />
      ) : (
        <input
          value={value}
          placeholder={placeholder}
          className={fieldClasses}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
          }}
        />
      )}

      {/* Hint that the text is editable: shown on hover, hidden while typing */}
      <Pen
        aria-hidden
        className="pointer-events-none absolute top-2 right-2.5 size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-0"
      />
    </div>
  );
};

const QuestionCard = ({ order }: { order: number }) => {
  return (
    <div className="border rounded p-4">
      <div className="flex items-center gap-2">
        {order}.
        <Input placeholder="Description" />
        <NativeSelectDemo />
      </div>
      <hr className="mt-4 mb-4" />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Switch />
          <span className="font-semibold">Required</span>
        </div>
        <div className="flex gap-1.5 items-center">
          <Button variant="ghost">
            {" "}
            <ArrowUp className="size-4" />{" "}
          </Button>
          <Button variant="ghost">
            {" "}
            <ArrowDown className="size-4" />{" "}
          </Button>
          <Button variant={"ghost"}>
            <Trash className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

const EditForm = ({ form }: { form: Form }) => {
  // The organization id from the URL /organizations/[organizationId]/forms/...
  const { organizationId } = useParams<{ organizationId: string }>();
  const [title, setTitle] = useState(form.title);
  const [description, setDescription] = useState(form.description ?? "");

  return (
    <div className="space-y-4 w-full ">
      <div className="flex flex-row justify-between items-center">
        <Link
          href={`/organizations/${organizationId}/forms`}
          className="flex items-center justify-start gap-1 text-muted-foreground"
        >
          <ArrowLeft className="size-4" />
          Forms
        </Link>

        <div className="flex gap-2 items-center justify-end">
          <Button variant={"outline"}>Save</Button>
          <Button>Publish</Button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <EditableText
          label="Form title"
          value={title}
          onChange={setTitle}
          placeholder="Untitled form"
          className="text-2xl font-semibold"
        />
        <EditableText
          label="Form description"
          value={description}
          onChange={setDescription}
          placeholder="Add a description (optional)"
          isTextarea
          className="text-sm text-muted-foreground"
        />
      </div>

      <QuestionCard order={1} />
    </div>
  );
};

export default EditForm;
