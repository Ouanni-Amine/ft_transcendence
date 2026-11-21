import { Button } from "@/components/ui/button";
import { QuestionType } from "@/generated/prisma/enums";
import {
  ChevronDown,
  Trash,
} from "lucide-react";
import { FiledClassName } from "../responses/InputField";
import { cn } from "cn";
import { InputCustom } from "@/components/ui-custom/InputCustom";

const getPrefix = (type: QuestionType) => {
  if (type == "SELECT")
    return (
      <ChevronDown className="absolute left-3 size-4 text-muted-foreground pointer-events-none" />
    );

  if (type == "CHECKBOX")
    return (
      <span className="absolute left-3  flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3" />
    );
  if (type == "RADIO")
    return <span className="absolute left-3  h-4 w-4 rounded-full border" />;

  return <></>;
};

export const OptionsCard = ({
  type,
  options,
  onChange,
  onDelete,
  option,
}: {
  type: QuestionType;
  options: string[];
  onChange: (value: string, index: number) => void;
  onDelete: (index: number) => void;
  option: string|null;
}) => {
  return (
    <div className="flex flex-col gap-2">
      {options.map((o, index) => (
        <div key={index} className="flex items-center gap-2 w-fit group/45">
          <div className="relative flex items-center w-full max-w-sm">
            <InputCustom
              iconUsed={getPrefix(type)}
              className={cn(FiledClassName, "pl-9")}
              value={o}
              maxLength={100}
              autoFocus={option ? true : false}
              onChange={(e) => onChange(e.target.value, index)}
              placeholder="Option..."
            />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-10 invisible group-hover/45:visible"
            disabled={options.length === 1}
            onClick={() => onDelete(index)}
          >
            <Trash className="size-4" />
          </Button>
        </div>
      ))}
    </div>
  );
};
