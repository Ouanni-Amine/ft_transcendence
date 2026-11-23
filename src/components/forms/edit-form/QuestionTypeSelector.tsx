// =============================================================================
// QuestionTypeSelector  —  the "Add a question" modal
//
// Shows one button per question type. Clicking one:
//   1. onSelect(type)  → useFormActions.handleSelect creates the question
//   2. setOpen(false)  → the modal closes
// The modal is "controlled": EditForm owns the open/closed state.
// =============================================================================

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QuestionType } from "@/generated/prisma/enums";
import { QUESTION_TYPE } from "@/types/forms.types";
import {
  AlignLeft,
  Calendar,
  CircleDot,
  Hash,
  ListChecks,
  LucideIcon,
  Mail,
  SquareChevronDown,
  Type,
} from "lucide-react";

// an object with type and label and icon
// One entry per QuestionType. Record<QuestionType, ...> makes TypeScript
// complain if a new type is added to the schema but forgotten here.
// Also used by the submissions table (getIcon) to show column icons.
export const TYPE_INFO: Record<
  QuestionType,
  { label: string; icon: LucideIcon }
> = {
  TEXT: { label: "Short answer", icon: Type },
  TEXTAREA: { label: "Long answer", icon: AlignLeft },
  EMAIL: { label: "Email", icon: Mail },
  NUMBER: { label: "Number", icon: Hash },
  DATE: { label: "Date", icon: Calendar },
  SELECT: { label: "Dropdown", icon: SquareChevronDown },
  RADIO: { label: "Single choice", icon: CircleDot },
  CHECKBOX: { label: "Multiple choice", icon: ListChecks },
};

// question type selector: when we select a question type, we create the
// question with that type and close the modal
export function QuestionTypeSelector({
  isOpen,
  setOpen,
  onSelect,
}: {
  isOpen: boolean;
  setOpen: (val: boolean) => void;
  onSelect: (type: QuestionType) => void;
}) {
  return (
    // onOpenChange: Radix calls it on Escape / click outside → closes the modal
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a question</DialogTitle>
          <DialogDescription>
            Pick the type of answer you need.
          </DialogDescription>
        </DialogHeader>

        {/* QUESTION_TYPE = every value of the QuestionType enum, in order */}
        <div className="grid grid-cols-2 gap-1.5">
          {QUESTION_TYPE.map((type) => {
            // `icon: Icon` renames it with a capital letter, so React treats
            // it as a component: <Icon />
            const { label, icon: Icon } = TYPE_INFO[type];
            return (
              <Button
                onClick={() => {
                  onSelect(type);
                  setOpen(false);
                }}
                key={type}
                variant="secondary"
                className="flex justify-start gap-3 text-muted-foreground hover:text-foreground"
              >
                <Icon className="size-4" />
                {label}
              </Button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default QuestionTypeSelector;
