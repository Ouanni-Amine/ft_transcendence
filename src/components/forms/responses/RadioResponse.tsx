import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { QuestionOption } from "@/generated/prisma/client";
import { cn } from "cn";

export const RadioResponse = ({
  options,
  value,
  onChange,
}: {
    options: QuestionOption[];
    value: string;
    onChange: (v: string) => void;
}) => {
  return (
    <RadioGroup value={value} onValueChange={onChange} className="w-fit">
      {options.map((option, i) => (
        <Label
          key={option.id}
          htmlFor={option.id}
          className={cn(
            "group flex p-2 rounded-lg shadow shadow-foreground/5 border  ring-2 ring-transparent ",
            "bg-muted/20 hover:bg-muted/40 border-border",
            "has-data-[state=checked]:border-primary  has-data-[state=checked]:ring-1 has-data-[state=checked]:ring-primary",
          )}
        >
          <span className="h-6 w-6 flex justify-center items-center  rounded font-bold bg-gray-800 text-background group-has-data-[state=checked]:bg-primary">
            {String.fromCharCode(65 + i)}
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-medium leading-none">{option.label}</span>
          </div>
          <RadioGroupItem
            className="sr-only"
            value={option.label}
            id={option.id}
          />
        </Label>
      ))}
    </RadioGroup>
  );
};
