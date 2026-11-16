import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { QuestionOption } from "@/generated/prisma/client";
import { cn } from "cn";
import { Checkbox } from "@/components/ui/checkbox";

export default function CheckboxResponse({
  options,
  value,
  onChange,
}: {
  options: QuestionOption[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <FieldGroup className="flex flex-col items-start gap-2">
      {options.map((option) => {
        const isChecked = value.includes(option.label);

        return (
          <Field
            key={option.id}
            orientation="horizontal"
            className={cn(
              "flex w-fit p-2 rounded-lg shadow shadow-foreground/5 border  ring-1 ring-transparent has-data-[state=checked]:ring-primary has-data-[state=checked]:border-primary ",
            )}
          >
            <Checkbox
              checked={isChecked}
              onCheckedChange={(check) =>
                onChange(
                  check
                    ? [...value, option.label] // add it
                    : value.filter((v) => v != option.label), // remove it
                )
              }
              id={option.id}
              name={option.id}
            />

            <FieldLabel htmlFor={option.id}>{option.label}</FieldLabel>
            <span className="w-0 h-6 invisible" />
          </Field>
        );
      })}
    </FieldGroup>
  );
}