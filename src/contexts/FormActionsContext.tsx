"use client";

// =============================================================================
// FormActionsContext  —  a "mailbox" between a page and the top bar
//
// Problem: the top bar (AppTopbar) is drawn by AppShell, OUTSIDE the page.
// But its buttons (Save, Publish, New form...) belong to the page.
//
// Solution:
//   - FormProvider wraps both the top bar and the page (in AppShell)
//   - the page calls setActions({...}) in an effect: "here are my buttons"
//   - TopBarFormActions reads `actions` and draws the matching buttons
//   - when the page closes it calls setActions(null): buttons disappear
//
// The context only stores what it was last given. That's why the editor
// re-sends its functions every time its data changes (see useFormActions).
// =============================================================================

import { FormStatus } from "@/generated/prisma/enums";
import { createContext, ReactNode, useContext, useState } from "react";

// What each page puts in the top bar. "page" says which one it is,
// so the top bar knows which buttons to show.
type EditorActions = {
  page: "editor";
  onSave: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  saving: boolean; // shows the spinner on Save
  publishing: boolean; // shows the spinner on Publish / Unpublish
  formId: string; // for the Preview and Copy link URLs
  status: FormStatus; // PUBLISHED → show "Unpublish", else "Publish"
  isDirty: boolean; // shows "Unsaved changes"
};

type FormsListActions = {
  page: "list";
  onCreate: () => void;
  creating: boolean;
  orgId: string;
  canCreate: boolean; // false for authors: no New form / Import buttons
};

// A "union" type: it is one OR the other. Checking `actions.page` tells
// TypeScript which one, so it knows which fields exist.
type FormActions = EditorActions | FormsListActions;

// null by default = "used outside a FormProvider" (useForm throws then)
const FormContext = createContext<{
  actions: FormActions | null;
  setActions: (actions: FormActions | null) => void;
} | null>(null);

// Wraps the app shell (top bar + page) so both can reach the same state
export function FormProvider({ children }: { children: ReactNode }) {
  const [actions, setActions] = useState<FormActions | null>(null);

  return (
    <FormContext.Provider value={{ actions, setActions }}>
      {children}
    </FormContext.Provider>
  );
}

// Read the context. Throws if a component is not inside FormProvider,
// so the mistake shows up right away instead of a silent undefined.
export function useForm() {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error("");
  return ctx;
}
