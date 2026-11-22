import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { QuestionType } from "@/generated/prisma/enums";
import { QuestionWithOptions } from "@/server/actions/form.actions";

const INPUT_TYPE: Partial<Record<QuestionType, string>> = {
  TEXT: "text",
  EMAIL: "email",
  NUMBER: "number",
  DATE: "date",
};

export const FiledClassName =
  "w-64 h-10 bg-background  font-medium";

export const InputField = ({
  question,
  value,
  onChange,
}: {
  question: QuestionWithOptions;
  value: string;
  onChange: (v: string) => void;
}) => {
  if (question.type == "TEXTAREA")
    return (
      <Textarea
        value={value}
        maxLength={5000}
        onChange={(e) => onChange(e.target.value)}
        placeholder={question.placeholder ?? "Your answer..."}
        className="max-w-lg bg-background shadow shadow-foreground/5"
      />
    );

  return (
    <Input
      type={INPUT_TYPE[question.type]}
      value={value}
      maxLength={1000}
      onChange={(e) => onChange(e.target.value)}
      placeholder={question.placeholder ?? "Your answer..."}
      className={FiledClassName}
    />
  );
};
