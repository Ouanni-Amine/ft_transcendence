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

export const InputField = ({
  question,
  value,
  onChange,
}: {
  question: QuestionWithOptions;
  value: string;
  onChange: (v: string) => void;
}) => {
  const className = "w-64 h-10 bg-background shadow shadow-foreground/5";

  if (question.type == "TEXTAREA")
    return (
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={question.placeholder ?? "Your answer..."}
        className="max-w-lg bg-background shadow shadow-foreground/5"
      />
    );

  if (question.type == "FILE")
    return (
      <Input
        type="file"
        onChange={(e) => onChange(e.target.files?.[0]?.name ?? "")}
        className={className}
      />
    );

  return (
    <Input
      type={INPUT_TYPE[question.type]}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={question.placeholder ?? "Your answer..."}
      className={className}
    />
  );
};