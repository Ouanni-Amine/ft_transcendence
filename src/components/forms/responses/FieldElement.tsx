import { QuestionWithOptions } from "@/server/actions/form.actions";
import CheckboxResponse from "./CheckboxResponse";
import { RadioResponse } from "./RadioResponse";
import { SelectResponse } from "./SelectResponse";
import { InputField } from "./InputField";

export const FieldElement = ({
  question,
  value,
  onChange,
}: {
  question: QuestionWithOptions;
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
}) => {
  if (question.type == "CHECKBOX")
    return (
      <CheckboxResponse
        options={question.options}
        value={(value as string[]) ?? []}
        onChange={onChange}
      />
    );

  if (question.type == "RADIO")
    return (
      <RadioResponse
        options={question.options}
        value={(value as string) ?? ""}
        onChange={onChange}
      />
    );

  if (question.type == "SELECT")
    return (
      <SelectResponse
        options={question.options}
        value={(value as string) ?? ""}
        onChange={onChange}
      />
    );

  return (
    <InputField
      question={question}
      value={(value as string) ?? ""}
      onChange={onChange}
    />
  );
};
