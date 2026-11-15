"use client";

import { QuestionType } from "@/generated/prisma/browser";
import { ArrowDown, ArrowLeft, ArrowUp, Pen, Plus, Trash } from "lucide-react";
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
import { FormWithQuestions, saveForm } from "@/server/actions/form.actions";
import { toast } from "sonner";
import { Spinner } from "../ui/spinner";

const QUESTION_TYPE = Object.values(QuestionType);
const CHOICE_TYPE: QuestionType[] = ["SELECT", "RADIO", "CHECKBOX"];

type EditableQuestion = {
  label: string;
  id: string;
  type: QuestionType;
  required: boolean;
  options: string[];
};

const OptionsCard = ({
  type,
  options,
  onChange,
  onDelete
}: {
  type: QuestionType;
  options: string[];
  onChange: (value: string, index: number) => void;
  onDelete: (index: number) => void;
}) => {
  return (
    <div className="flex flex-col gap-2">
      {options.map((o, index) => (
        <div key={index} className="flex items-center gap-2">
          {type === "SELECT" ? (
            <span className="w-4 text-sm text-muted-foreground">
              {String.fromCharCode(65 + index)}
            </span>
          ) : (
            <span className="size-4 rounded-sm border" />
          )}
          <Input
            className="w-fit"
            value={o}
            onChange={(e) => onChange(e.target.value, index)}
            placeholder="Option..."
          ></Input>
          <Button variant={'outline'}  disabled={options.length === 1} onClick={() => onDelete(index)} ><Trash className="size-4" /></Button>
        </div>
      ))}
    </div>
  );
};

const QuestionCard = ({
  order,
  question,
  onDelete,
  onChangeOrder,
  isLast,
  isFirst,
  onAdd,
  onEditOption,
  setType,
  setLabel,
  setRequired,
  deleteOption,
}: {
  order: number;
  question: EditableQuestion;
  onDelete: (id: string) => void;
  onChangeOrder: (move: "UP" | "DOWN", order: number) => void;
  isLast: boolean;
  isFirst: boolean;
  onAdd: () => void;
  onEditOption: (id: string, val: string, index: number) => void;
  setType: (id: string, value: QuestionType) => void;
  setLabel: (id: string, value: string) => void;
  setRequired: (id: string, value: boolean) => void;
  deleteOption : (id:string, index: number) => void;
}) => {
  const hasOptions = CHOICE_TYPE.includes(question.type);

  const setOptions = (val: string, index: number) => {
    onEditOption(question.id, val, index);
  };

  const handleDelete = (index: number) => {
    deleteOption(question.id, index);
  } 

  return (
    <div className="border rounded p-4">
      <div className="flex items-center gap-2">
        {order + 1}.
        <Input
          placeholder="Quetion"
          value={question.label}
          onChange={(e) => setLabel(question.id, e.target.value)}
        />
        <NativeSelect
          value={question.type}
          onChange={(e) => setType(question.id, e.target.value as QuestionType)}
        >
          {QUESTION_TYPE.map((qt) => (
            <NativeSelectOption key={qt} value={qt}>
              {qt.toLowerCase()}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <hr className="mt-4 mb-4" />
      {hasOptions ? (
        <div className="flex flex-col gap-2">
          <OptionsCard
            options={question.options}
            type={question.type}
            onChange={setOptions}
            onDelete={handleDelete}
          />
          <Button
            className="flex gap-2 w-fit"
            variant={"outline"}
            onClick={onAdd}
          >
            <Plus className="size-4" />
            Add option
          </Button>
          <hr className="mt-4 mb-4" />
        </div>
      ) : null}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Switch
            checked={question.required}
            onCheckedChange={(value) => setRequired(question.id, value)}
          />
          <span className="font-semibold">Required</span>
        </div>
        <div className="flex gap-1.5 items-center">
          {
            <Button
              variant="ghost"
              disabled={isFirst}
              onClick={() => onChangeOrder("UP", order)}
            >
              <ArrowUp className="size-4" />{" "}
            </Button>
          }
          {
            <Button
              variant="ghost"
              disabled={isLast}
              onClick={() => onChangeOrder("DOWN", order)}
            >
              <ArrowDown className="size-4" />{" "}
            </Button>
          }
          <Button variant={"ghost"} onClick={() => onDelete(question.id)}>
            <Trash className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

const EditableText = ({
  value,
  onChange,
  placeholder,
  className,
  isTextarea = false,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  isTextarea?: boolean;
}) => {
  const fieldClasses = cn(
    "w-full resize-none rounded-md bg-transparent px-2 py-1 pr-8 outline-none transition-colors",
    "field-sizing-content",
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

      <Pen
        aria-hidden
        className="pointer-events-none absolute top-2 right-2.5 size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-0"
      />
    </div>
  );
};

const EditForm = ({ form }: { form: FormWithQuestions }) => {
  const { organizationId } = useParams<{ organizationId: string }>();
  const [title, setTitle] = useState(form.title);
  const [description, setDescription] = useState(form.description ?? "");
  const [saving, setSaving] = useState(false);
  const [questions, setQuestions] = useState<EditableQuestion[]>(
    form.questions.map((q) => ({
      label: q.label,
      required: q.required,
      id: q.id,
      options: q.options.map((o) => o.label),
      type: q.type,
    })),
  );

  

  const handleSave = async () => {
    setSaving(true);
    const freshForm = await saveForm({
      formId: form.id,
      data: { title: title, description: description, questions: questions },
    });
    if (freshForm){ toast.success("Saved"); setQuestions(
      freshForm.questions.map((q) => ({
        label: q.label,
        required: q.required,
        id: q.id,
        options: q.options.map((o) => o.label),
        type: q.type,
      })),
    );}
    else {
      toast.error("Not saved");

    }
    setSaving(false);

   
  };

  const deleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id != id));
  };

  const changeOrder = (move: "UP" | "DOWN", index: number) => {
    const copy = [...questions]; // a NEW array with the same items
    const target = move === "UP" ? index - 1 : index + 1;

    [copy[index], copy[target]] = [copy[target], copy[index]]; // swap the two items

    setQuestions(copy); // new array → React re-renders
  };

  const addOption = (id: string) => {
    setQuestions(
      questions.map((q) =>
        q.id === id ? { ...q, options: [...q.options, ""] } : q,
      ),
    );
  };

  const editOption = (id: string, val: string, index: number) => {
    setQuestions(
      questions.map((q) =>
        q.id === id
          ? {
              ...q,
              options: q.options.map((o, i) => (i === index ? val : o)),
            }
          : q,
      ),
    );
  };

  const handleDeleteOption = (id: string, index: number) => {
     setQuestions(
      questions.map((q) =>
        q.id === id
          ? {
              ...q,
              options: q.options.filter((_, i) => i!=index),
            }
          : q,
      ),
    );
  }

  const createQuestion = (): EditableQuestion => {
    return {
      id: `quest-${Date.now().toString()}`,
      label: "",
      type: "TEXT",
      required: true,
      options: [],
    };
  };

  const setQuestionType = (id: string, value: QuestionType) => {
    if (
      CHOICE_TYPE.includes(value) &&
      questions.find((q) => q.id == id)?.options.length == 0
    ) {
      setQuestions(
        questions.map((q) =>
          q.id === id ? { ...q, type: value, options: [""] } : q,
        ),
      );
    } else
      setQuestions(
        questions.map((q) => (q.id === id ? { ...q, type: value } : q)),
      );
  };

  const editQuestionLabel = (id: string, value: string) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, label: value } : q)),
    );
  };

  const addQuetion = () => {
    setQuestions((prev) => [...prev, createQuestion()]);
  };

  const setQuestionRequired = (id: string, value: boolean) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, required: value } : q)),
    );
  };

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
          <Button
            variant={"outline"}
            className="flex gap-2"
            onClick={handleSave}
            disabled={saving}
          >
            {saving && <Spinner />}
            Save
          </Button>
          <Button>Publish</Button>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-col gap-1",
          saving ? "opacity-30" : "opacity-100",
        )}
      >
        <EditableText
          value={title}
          onChange={setTitle}
          placeholder="Untitled form"
          className="text-2xl font-semibold"
        />
        <EditableText
          value={description}
          onChange={setDescription}
          placeholder="Add a description (optional)"
          isTextarea
          className="text-sm text-muted-foreground"
        />
      </div>

      {questions.map((q, index) => (
        <QuestionCard
          key={q.id}
          order={index}
          question={q}
          onDelete={deleteQuestion}
          onChangeOrder={changeOrder}
          isLast={index == questions.length - 1}
          isFirst={index == 0}
          onAdd={() => addOption(q.id)}
          onEditOption={editOption}
          setType={setQuestionType}
          setLabel={editQuestionLabel}
          setRequired={setQuestionRequired}
          deleteOption={handleDeleteOption}
        />
      ))}

      <Button variant={"outline"} onClick={addQuetion}>
        Add question
      </Button>
    </div>
  );
};

export default EditForm;
