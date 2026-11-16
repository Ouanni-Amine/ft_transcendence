import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE, EditableQuestion, QUESTION_TYPE } from "../EditForm";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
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
  Mail,
  Plus,
  Trash,
  Type,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { EditableTextField } from "./EditableText";
import { QuestionPreferences } from "./QuestionPreferences";
import { FiledClassName } from "../responses/InputField";
import { InputCustom } from "@/components/ui-custom/InputCustom";
import { cn } from "cn";


const iconClass = "absolute left-3 size-4 text-muted-foreground pointer-events-none";

const ANSWER_PREVIEW: Partial<
  Record<QuestionType, { icon: React.ReactNode; text: string; editable: boolean }>
> = {
  TEXT: { icon: <Type className={iconClass} />, text: "Type a placeholder", editable: true },
  TEXTAREA: { icon: <AlignLeft className={iconClass} />, text: "Type a placeholder", editable: true },
  EMAIL: { icon: <Mail className={iconClass} />, text: "Type a placeholder", editable: true },
  NUMBER: { icon: <Hash className={iconClass} />, text: "Type a placeholder", editable: true },
  DATE: { icon: <Calendar className={iconClass} />, text: "Type a placeholder", editable: false },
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

  // DATE has no placeholder: just show what it looks like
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
      onChange={(e) => onChange(e.target.value)}
      placeholder={preview.text}
      className={cn(FiledClassName, "pl-9")}
    />
  );
};

export const QuestionCard = ({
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
  setPlaceholder,
  deleteOption,
  setOpen,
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
  setPlaceholder: (id: string, value: string) => void;
  deleteOption: (id: string, index: number) => void;
  setOpen: (open: boolean) => void;
}) => {
  const hasOptions = CHOICE_TYPE.includes(question.type);

  const setOptions = (val: string, index: number) => {
    onEditOption(question.id, val, index);
  };

  const handleDelete = (index: number) => {
    deleteOption(question.id, index);
  };

  return (
    <div className="group">
      <div className="relative flex-1">
        <div className="absolute right-full top-1/2 -translate-y-1/2 flex items-center gap-0.5 pr-2 invisible group-hover:visible group-focus:visible">
          <Button
            className="px-1"
            variant="ghost"
            onClick={() => onDelete(question.id)}
          >
            <Trash className="text-muted-foreground/70" />
          </Button>
          <QuestionPreferences
          type={question.type}
          setType={(v) => {
            setType(question.id, v)
          }}
          isFirst={isFirst}
          isLast={isLast}
          setRequired={(v) => {
            setRequired(question.id, v)
          }}
          required={question.required}
          order={order}
            orderChange={onChangeOrder}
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
            onChange={setLabel}
            questionId={question.id}
          />
          {question.required && (
            <span className="flex items-center justify-center w-4 h-4 bg-gray-300 rounded-full  ">
              <Asterisk className="size-3" />
            </span>
          )}
        </div>
      </div>

      {/* <div className="flex items-center gap-2">
     
      
      {/* <hr className="mt-4 mb-4" /> */}

      <div className="flex flex-col gap-2">
        {!hasOptions && (
          <div className="mb-1.5">
            <AnswerPreview
              type={question.type}
              value={question.placeholder}
              onChange={(value) => setPlaceholder(question.id, value)}
            />
          </div>
        )}

        {hasOptions ? (
          <div className="flex flex-col gap-2">
            <OptionsCard
              options={question.options}
              type={question.type}
              onChange={setOptions}
              onDelete={handleDelete}
            />
            <Button
              className="flex gap-2 w-fit h-10 border-muted-foreground"
              variant={"secondary"}
              onClick={onAdd}
            >
              <Plus className="size-4" />
              Add option
            </Button>
          </div>
        ) : null}
        <div className="flex items-center justify-between">
          {/* <div className="flex items-center gap-1">
          <Switch
            checked={question.required}
            onCheckedChange={(value) => setRequired(question.id, value)}
          />
          <span className="font-semibold">Required</span>
        </div> */}
          {/* <div className="flex gap-1.5 items-center">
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
        </div> */}
        </div>
      </div>
    </div>
  );
};
