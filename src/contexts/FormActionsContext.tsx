"use client";

import { FormStatus } from "@/generated/prisma/enums";
import { createContext, ReactNode, useContext, useState } from "react";

// What each page puts in the top bar. "page" says which one it is,
// so the top bar knows which buttons to show.
type EditorActions = {
  page: "editor";
  onSave: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  saving: boolean;
  publishing: boolean;
  formId: string;
  status: FormStatus;
  isDirty: boolean;
};

type FormsListActions = {
  page: "list";
  onCreate: () => void;
  creating: boolean;
  orgId: string;
  canCreate: boolean; // false for authors: no New form / Import buttons
};

type FormActions = EditorActions | FormsListActions;

const FormContext = createContext<{
  actions: FormActions | null;
  setActions: (actions: FormActions | null) => void;
} | null>(null);

export function FormProvider({ children }: { children: ReactNode }) {
  const [actions, setActions] = useState<FormActions | null>(null);

  return (
    <FormContext.Provider value={{ actions, setActions }}>
      {children}
    </FormContext.Provider>
  );
}

export function useForm() {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error("");
  return ctx;
}
