// =============================================================================
// useFormActions  —  everything about saving the editor
//
//   - Save / Publish / Unpublish (and their loading states)
//   - validation errors shown on the question cards
//   - "Unsaved changes" (isDirty) + the browser's "leave site?" warning
//   - which question was just added (so it gets the focus)
//   - the "Add a question" modal (open / closed + what happens on pick)
//   - sending the editor's buttons to the top bar (FormActionsContext)
//
// Save flow:
//   click Save (top bar)
//     → handleSave → saveChanges
//       → validQuestions()          client check, errors shown on the cards
//       → saveForm(...)             server action: zod + checks + transaction
//       → replace questions with the saved ones (new questions get real ids)
//       → new snapshot              so "Unsaved changes" disappears
//
// Publish flow:  saveChanges() first, then updateFormStatus("PUBLISHED").
// =============================================================================

import type { FormWithQuestions } from "@/types/forms.types";
import { useForm } from "@/contexts/FormActionsContext";
import { FormStatus, QuestionType } from "@/generated/prisma/enums";
import { createQuestion, validateQuestion } from "@/lib/utils";
import { saveForm, updateFormStatus } from "@/server/actions/form.actions";
import { EditableQuestion } from "@/schemas/form.schema";
import { MAX_QUESTIONS } from "@/types/forms.types";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const useFormActions = ({
  form,
  questions,
  title,
  setQuestions,
  setOption,
}: {
  form: FormWithQuestions; // the form as loaded from the database
  questions: EditableQuestion[]; // the current (maybe unsaved) questions
  title: string; // the current (maybe unsaved) title
  setQuestions: (q: EditableQuestion[]) => void;
  setOption: (id: string | null) => void;
}) => {
  // Is the "Add a question" modal open?
  const [openQuestionSelector, setOpenQuestionSelector] = useState(false);
  // Loading flags: disable the buttons + dim the editor while working
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  // Id of the question just added → its label input gets the focus
  const [questionId, setQuestionId] = useState<string | null>(null);
  // DRAFT / PUBLISHED / CLOSED: decides if the top bar shows Publish or Unpublish
  const [formStatus, setFormStatus] = useState<FormStatus>(form.status);
  // Validation messages, keyed by question id: { "abc123": "Options can't be empty" }
  const [errors, setErrors] = useState<Record<string, string>>({});
  // The last saved version, as a JSON string. Starts as the loaded data.
  const [savedSnapshot, setSavedSnapshot] = useState(
    JSON.stringify({ title, questions: questions }),
  );

  // setActions = how we put our buttons in the top bar
  const { setActions } = useForm();

  // "Unsaved changes": the current data turned into JSON is different from
  // the last saved JSON. It is CALCULATED on every render (not a state), so
  // it can never be out of date. Undoing a change makes it false again.
  const isDirty = JSON.stringify({ title, questions }) !== savedSnapshot;

  // While there are unsaved changes, ask the browser to warn the user if
  // they close or reload the tab. The cleanup removes the listener when
  // isDirty becomes false again or the page is left.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  // EFFECT 1: build the Save / Publish / Unpublish functions and send them
  // to the top bar.
  // Why inside an effect, re-run when the data changes? A function remembers
  // the values from the render it was created in. If the top bar kept an old
  // handleSave, it would save OLD questions. Re-sending after every change
  // means the top bar always has the newest version.
  useEffect(() => {
    // Client-side check, same rules as the server (validateQuestion in utils).
    // Puts the messages on the cards and returns true if everything is OK.
    const validQuestions = () => {
      const errors = validateQuestion(questions);
      setErrors(errors);
      if (Object.keys(errors).length != 0) {
        toast.error("Some questions need attention");
        return false;
      }
      return true;
    };

    // Shared by Save and Publish: validate, save, then update the editor
    // with what the database now holds. Returns true when saved.
    const saveChanges = async () => {
      if (!validQuestions()) return false;

      const freshForm = await saveForm({
        formId: form.id,
        data: { title, questions },
      });
      if (!freshForm.ok) {
        toast.error(freshForm.error);
        return false;
      }

      const data = freshForm.data;
      if (!data) return;

      // New questions had temporary "quest-..." ids. After saving they have
      // real database ids, so we replace our list with the saved one.
      // Otherwise the next Save would create them a second time.
      const freshQuestions = data.questions.map((q) => ({
        label: q.label,
        required: q.required,
        id: q.id,
        options: q.options.map((o) => o.label),
        type: q.type,
        placeholder: q.placeholder ?? "",
      }));
      setQuestions(freshQuestions);
      // New snapshot = "this is saved" → isDirty becomes false
      setSavedSnapshot(JSON.stringify({ title, questions: freshQuestions }));
      setQuestionId(null);
      setOption(null);
      return true;
    };

    const handleSave = async () => {
      // Checked before setSaving(true), so we never get stuck on "Saving"
      if (questions.length > MAX_QUESTIONS) {
        toast.error(`Too many questions (max ${MAX_QUESTIONS})`);
        return;
      }
      setSaving(true);
      if (await saveChanges()) toast.success("Saved");
      setSaving(false);
    };

    // Back to DRAFT: the public link stops working ("Form not found")
    const handleUnpublish = async () => {
      setPublishing(true);
      try {
        const status = await updateFormStatus(form.id, "DRAFT");
        if (status) {
          toast.success("Unpublished");
          setFormStatus("DRAFT");
        } else toast.error("Could not unpublish the form");
      } catch (error) {
        console.log(error);
        toast.error("Could not unpublish the form");
      }
      setPublishing(false);
    };

    // Publish = save the current changes first, then change the status.
    // (The server also refuses to publish a form with 0 questions.)
    const handlePublish = async () => {
      if (questions.length === 0) {
        toast.error("Add at least one question");
        return;
      }
      setPublishing(true);
      if (await saveChanges()) {
        const updated = await updateFormStatus(form.id, "PUBLISHED");
        if (updated) {
          setFormStatus("PUBLISHED");
          toast.success("Published");
        } else toast.error("Could not publish the form");
      }
      setPublishing(false);
    };

    // Put the editor's buttons and their states in the top bar
    setActions({
      page: "editor",
      saving,
      onSave: handleSave,
      onPublish: handlePublish,
      publishing,
      formId: form.id,
      status: formStatus,
      onUnpublish: handleUnpublish,
      isDirty,
    });
  }, [
    // re-run (= re-send fresh functions) whenever any of these change
    title,
    saving,
    questions,
    publishing,
    formStatus,
    isDirty,
    form.id,
    setActions,
    setOption,
    setQuestions,
  ]);

  // EFFECT 2: runs its cleanup only when the editor is closed (unmount):
  // removes the editor's buttons from the top bar.
  useEffect(() => {
    return () => setActions(null);
  }, [setActions]);

  // When the user picks a type in the modal: create a new question of that
  // type, add it at the end, and remember its id so its label gets the focus.
  // (createQuestion gives it a temporary "quest-..." id.)
  const handleSelect = (type: QuestionType) => {
    const question = createQuestion(type);
    const newQuestions = [...questions, question];
    setQuestions(newQuestions);
    setQuestionId(question.id);
  };

  // Only what EditForm needs to draw the page. Save / Publish go through
  // the context to the top bar instead.
  return {
    handleSelect,
    openQuestionSelector,
    setOpenQuestionSelector,
    questionId,
    errors,
    saving,
    publishing,
    setErrors,
  };
};
