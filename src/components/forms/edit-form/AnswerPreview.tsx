import InputCustom from "@/components/ui-custom/InputCustom";
import { QuestionType } from "@/generated/prisma/enums";
import { AlignLeft, Calendar, Hash, Mail, Type } from "lucide-react";
import { FiledClassName } from "../responses/InputField";
import { cn } from "cn";

const iconClass =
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

export const AnswerPreview = ({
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
