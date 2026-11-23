// =============================================================================
// EditableText / EditableTextField  —  inputs that look like plain text
//
// No border, transparent background: they look like a heading until you
// click in them. `field-sizing-content` makes the input grow with its text.
// Enter or Escape leaves the field (blur), like finishing a title edit.
//
//   EditableText       → the form title (top of the editor)
//   EditableTextField  → a question label (inside each QuestionCard)
// =============================================================================

import { cn } from "cn";
import { useEffect, useRef } from "react";

// The form title
export const EditableText = ({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  className?: string;
}) => {
  const fieldClasses = cn(
    "w-full resize-none rounded-md bg-transparent py-1 pr-8  outline-none transition-colors",
    "field-sizing-content",
    "placeholder:text-muted-foreground/30",
    className,
  );

  return (
    <div className="">
      {/* autoFocus: the cursor starts in the title when the editor opens.
        maxLength 100 = same limit as the server (zod). */}
      <input
        value={value}
        placeholder={"Form title"}
        maxLength={100}
        autoFocus
        className={fieldClasses}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
        }}
      />
    </div>
  );
};

// A question label. Only the question that was JUST ADDED gets the focus
// and is scrolled into view.
export const EditableTextField = ({
  value,
  onChange,
  className,
  questionId,
  newQuestion,
}: {
  newQuestion: string | null; // id of the question just added (or null)
  value: string;
  onChange: (questionId: string, value: string) => void;
  className?: string;
  questionId: string; // id of THIS question
}) => {
  const fieldClasses = cn(
    "w-fit max-w-80 resize-none rounded-md bg-transparent py-1 text-lg font-semibold outline-none transition-colors h-12",
    "field-sizing-content",
    "placeholder:text-muted-foreground/30",
    className,
  );

  // A ref = direct access to the real <input> in the page,
  // needed to call .focus() and .scrollIntoView() on it
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isNew = newQuestion === questionId; // only the question just added

  // When this question becomes "the new one": focus it and scroll the page
  // so it is in the middle of the screen. On first load newQuestion is null,
  // so nothing jumps.
  // Why not autoFocus alone? It fires while the "Add a question" modal is
  // still closing, and the modal takes the focus back. The effect runs a
  // bit later, after the modal is gone.
  useEffect(() => {
    if (!isNew) return;
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [isNew]);

  return (
    <div className="">
      {/* maxLength 200 = same limit as the server (zod) */}
      <input
        ref={inputRef}
        autoFocus={isNew}
        value={value}
        placeholder={"Type your question..."}
        maxLength={200}
        className={fieldClasses}
        onChange={(e) => onChange(questionId, e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
        }}
      />
    </div>
  );
};
