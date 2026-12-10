import { useRef } from "react";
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

export function QuestionTypeSelector({
  isOpen,
  setOpen,
  onSelect,
}: {
  isOpen: boolean;
  setOpen: (val: boolean) => void;
  onSelect: (type: QuestionType) => void;
}) {
  const picked = useRef<QuestionType | null>(null);

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent
        className="sm:max-w-md"
        onCloseAutoFocus={(e) => {
          if (!picked.current) return;
          e.preventDefault();
          onSelect(picked.current);
          picked.current = null;
        }}
      >
        <DialogHeader>
          <DialogTitle>Add a question</DialogTitle>
          <DialogDescription>
            Pick the type of answer you need.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-1.5">
          {QUESTION_TYPE.map((type) => {
            const { label, icon: Icon } = TYPE_INFO[type];
            return (
              <Button
                onClick={() => {
                  picked.current = type;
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
