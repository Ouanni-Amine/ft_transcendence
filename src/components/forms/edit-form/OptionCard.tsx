// =============================================================================
// OptionsCard  —  the list of options of a choice question
//
// Each option = one input + a trash button that shows on hover.
// A small icon inside each input shows the question type at a glance:
//   SELECT → chevron ⌄    CHECKBOX → square ☐    RADIO → circle ○
// =============================================================================

import { Button } from "@/components/ui/button";
import { QuestionType } from "@/generated/prisma/enums";
import {
  ChevronDown,
  Trash,
} from "lucide-react";
import { FiledClassName } from "../responses/InputField";
import { cn } from "cn";
import { InputCustom } from "@/components/ui-custom/InputCustom";

// The icon drawn inside each option input, on the left.
// `absolute left-3` is required: InputCustom is a flex row, so without
// `absolute` the icon would push the input to the side instead of
// sitting on top of it.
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
  options: string[]; // just the labels: ["Yes", "No"]
  onChange: (value: string, index: number) => void;
  onDelete: (index: number) => void;
  option: string|null; // set after "Add option" → new input gets the focus
}) => {
  return (
    <div className="flex flex-col gap-2">
      {/* key = index: options have no id in the editor (only labels).
        group/45 = a named group, so only THIS row's trash button reacts
        to hover (group-hover/45:visible), not the whole card's. */}
      {options.map((o, index) => (
        <div key={index} className="flex items-center gap-2 w-fit group/45">
          <div className="relative flex items-center w-full max-w-sm">
            {/* autoFocus only acts when an input APPEARS, so after
              "Add option" only the new empty input takes the focus;
              the existing ones are already on the page and ignore it.
              maxLength 100 = same limit as the server (zod). */}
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

          {/* Delete: invisible until the row is hovered.
            Disabled when it's the last option: a choice question needs
            at least one. */}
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
