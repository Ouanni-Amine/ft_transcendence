import { QuestionType } from "@/generated/prisma/enums";
import { OptionsCard } from "./OptionCard";
import { Button } from "@/components/ui/button";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Asterisk,
  Calendar,
  GripVertical,
  Hash,
  Info,
  Mail,
  Plus,
  Trash,
  Type,
} from "lucide-react";
import { EditableTextField } from "./EditableText";
import { QuestionPreferences } from "./QuestionPreferences";
import { FiledClassName } from "../responses/InputField";
import { InputCustom } from "@/components/ui-custom/InputCustom";
import { cn } from "cn";
import { useEffect } from "react";
import { CHOICE_TYPE } from "@/types/forms.types";
import { useQuestions } from "@/hooks/useQuestions";
import { EditableQuestion } from "@/schemas/form.schema";


export const iconClass =
  "absolute left-3 size-4 text-muted-foreground pointer-events-none";

const ANSWER_PREVIEW: Partial<
  Record<
    QuestionType,
    { icon: React.ReactNode; text: string; editable: boolean }
  >
> = {
  TEXT: {
    icon: <Type className={iconClass} />,
    text: "Type a placeholder",
    editable: true,
  },
  TEXTAREA: {
    icon: <AlignLeft className={iconClass} />,
    text: "Type a placeholder",
    editable: true,
  },
  EMAIL: {
    icon: <Mail className={iconClass} />,
    text: "Type a placeholder",
    editable: true,
  },
  NUMBER: {
    icon: <Hash className={iconClass} />,
    text: "Type a placeholder",
    editable: true,
  },
  DATE: {
    icon: <Calendar className={iconClass} />,
    text: "Type a placeholder",
    editable: false,
  },
};

const AnswerPreview = ({
  type,
  value,
  onChange,
}: {
  type: QuestionType;
  value: string;
  onChange: (value: string) => void;
}) => {
  const preview = ANSWER_PREVIEW[type];
  if (!preview) return null;

  if (!preview.editable)
    return (
      <InputCustom
        iconUsed={preview.icon}
        autoFocus={false}
        readOnly
        tabIndex={-1}
        placeholder={preview.text}
        className={cn(FiledClassName, "pl-9 pointer-events-none")}
      />
    );

  return (
    <InputCustom
      iconUsed={preview.icon}
      autoFocus={false}
      value={value}
      maxLength={200}
      onChange={(e) => onChange(e.target.value)}
      placeholder={preview.text}
      className={cn(FiledClassName, "pl-9")}
    />
  );
};

export const QuestionCard = ({
  order,
  question,
  isLast,
  isFirst,
  actions,
  newQuestion,
  error,
  removeError,
}: {
  order: number;
  question: EditableQuestion;
  isLast: boolean;
  isFirst: boolean;
  actions: ReturnType<typeof useQuestions>; // everything that edits the questions
  newQuestion: string | null;
  error: string | null;
  removeError: (qId: string) => void;
}) => {
  const hasOptions = CHOICE_TYPE.includes(question.type);

  useEffect(() => {
    removeError(question.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question]);

  return (
    <div className={cn("group pl-6.5 md:pl-0")}>
      {error && (
        <span className="flex px-4 p-2 border-2 border-red-300 w-fit rounded-full items-center gap-2 font-semibold">
          <Info /> {error}
        </span>
      )}
      <div className="relative flex-1">
        <div className="absolute right-full top-1/2 -translate-y-1/2 flex items-center gap-0.5 pr-2">
          <Button
            disabled={isFirst}
            className="px-1 hidden md:block"
            variant="ghost"
            onClick={() => actions.changeOrder("UP", order)}
          >
            <ArrowUp className="text-muted-foreground/70" />
          </Button>
          <Button
            className="px-1 hidden md:block"
            variant="ghost"
            disabled={isLast}
            onClick={() => actions.changeOrder("DOWN", order)}
          >
            <ArrowDown className="text-muted-foreground/70" />
          </Button>
          <Button
            className="px-1 hidden md:block"
            variant="ghost"
            onClick={() => actions.deleteQuestion(question.id)}
          >
            <Trash className="text-muted-foreground/70" />
          </Button>
          <QuestionPreferences
            isFirst={isFirst}
            isLast={isLast}
            setRequired={(v) => actions.setQuestionRequired(question.id, v)}
            onDelete={() => actions.deleteQuestion(question.id)}
            required={question.required}
            order={order}
            orderChange={actions.changeOrder}
            trigger={
              <Button className="px-1" variant="ghost">
                <GripVertical className="text-muted-foreground/70" />
              </Button>
            }
          />
        </div>

        <div className="flex items-center gap-2">
          <EditableTextField
            value={question.label}
            onChange={actions.editQuestionLabel}
            questionId={question.id}
            newQuestion={newQuestion}
            className={cn(error ? "placeholder:text-red-200" : "")}
          />
          {question.required && (
            <span className="flex items-center justify-center shrink-0 w-4 h-4 bg-foreground/70 text-background rounded-full  ">
              <Asterisk className="size-3" />
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {!hasOptions && (
          <div className="mb-1.5">
            <AnswerPreview
              type={question.type}
              value={question.placeholder}
              onChange={(value) =>
                actions.setQuestionPlaceholder(question.id, value)
              }
            />
          </div>
        )}

        {hasOptions ? (
          <div className="flex flex-col gap-2">
            <OptionsCard
              options={question.options}
              type={question.type}
              onChange={(value, index) =>
                actions.editOption(question.id, value, index)
              }
              onDelete={(index) =>
                actions.handleDeleteOption(question.id, index)
              }
              option={actions.option}
            />
            <Button
              className="flex gap-2 w-fit h-10 border-muted-foreground"
              variant={"secondary"}
              onClick={() => actions.addOption(question.id)}
            >
              <Plus className="size-4" />
              Add option
            </Button>
          </div>
        ) : null}
        <div className="flex items-center justify-between"></div>
      </div>
    </div>
  );
};
