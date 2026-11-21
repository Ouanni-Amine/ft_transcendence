import { useForm } from "@/contexts/FormActionsContext";
import { FormStatus, QuestionType } from "@/generated/prisma/enums";
import { createQuestion, downloadFile, validateQuestion } from "@/lib/utils";
import { QuestionsArraySchema, QuestionSchema } from "@/schemas/form.schema";
import {
  FormWithQuestions,
  saveForm,
  updateFormStatus,
} from "@/server/actions/form.actions";
import { EditableQuestion } from "@/schemas/form.schema";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const useFormActions = ({
  form,
  questions,
  title,
  setQuestions,
  setOption,
}: {
  form: FormWithQuestions;
  questions: EditableQuestion[];
  title: string;
  setQuestions: (q: EditableQuestion[]) => void;
  setOption: (id: string | null) => void;
}) => {
  const [openQuestionSelector, setOpenQuestionSelector] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [formStatus, setFormStatus] = useState<FormStatus>(form.status);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedSnapshot, setSavedSnapshot] = useState(
    JSON.stringify({ title, questions: questions }),
  );

  const { setActions } = useForm();

  const isDirty = JSON.stringify({ title, questions }) !== savedSnapshot;

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  useEffect(() => {
    const validQuestions = () => {
      const errors = validateQuestion(questions);
      setErrors(errors);
      if (Object.keys(errors).length != 0) {
        toast.error("Some questions need attention");
        return false;
      }
      return true;
    };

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

      const freshQuestions = data.questions.map((q) => ({
        label: q.label,
        required: q.required,
        id: q.id,
        options: q.options.map((o) => o.label),
        type: q.type,
        placeholder: q.placeholder ?? "",
      }));
      setQuestions(freshQuestions);
      setSavedSnapshot(JSON.stringify({ title, questions: freshQuestions }));
      setQuestionId(null);
      setOption(null);
      return true;
    };

    const handleSave = async () => {
      setSaving(true);
      if (questions.length >= 125) {
        toast.error("Too many qiestions");
        return;
      }
      if (await saveChanges()) toast.success("Saved");
      setSaving(false);
    };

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

    const handleExport = () => {
      const exportedJson = JSON.stringify(
        questions.map((question) => ({ ...question, id: "###" })),
      );
      downloadFile({
        data: exportedJson,
        fileName: `${form.title}-${form.id}.json`,
        mimeType: "Application/json",
      });
      console.log("Exported : ", exportedJson);
    };

    const handleImport = () => {
      const JSON_TMP = `[{"label":"Name (optional)","required":false,"id":"###","options":[],"type":"TEXT","placeholder":""},{"label":"Which module did you finish last?","required":true,"id":"###","options":["HTML & CSS","JavaScript","React","Node.js","Databases","Final project"],"type":"SELECT","placeholder":""},{"label":"Pace of the course","required":true,"id":"###","options":["Too slow","Just right","Too fast"],"type":"RADIO","placeholder":""},{"label":"Hours per week you studied","required":false,"id":"###","options":[],"type":"NUMBER","placeholder":""},{"label":"Most useful parts","required":false,"id":"###","options":["Lectures","Live coding","Projects","Code reviews","Mentoring"],"type":"CHECKBOX","placeholder":""},{"label":"Would you recommend this course?","required":true,"id":"###","options":["Yes","Maybe","No"],"type":"RADIO","placeholder":""},{"label":"Comments for the instructors","required":false,"id":"###","options":[],"type":"TEXTAREA","placeholder":""}]`;
      const parsed: unknown = JSON.parse(JSON_TMP);
      const result = QuestionsArraySchema.safeParse(parsed);
      if (!result.success) {
        toast.error("Invalid data imported");
        return;
      }
      setQuestions(
        result.data.map((q, i) => ({ ...q, id: `quest-${Date.now()}-${i}` })),
      );
    };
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
      onExport: handleExport,
      onImport: handleImport,
    });
  }, [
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

  useEffect(() => {
    return () => setActions(null);
  }, [setActions]);

  const handleSelect = (type: QuestionType) => {
    const question = createQuestion(type);
    const newQuestions = [...questions, question];
    setQuestions(newQuestions);
    setQuestionId(question.id);
  };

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
