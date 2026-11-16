"use client";

import { createContext, ReactNode, useContext, useState } from "react";

type FormActions = {
  onSave: () => void;
  onPublish: () => void;
  saving: boolean;
};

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
