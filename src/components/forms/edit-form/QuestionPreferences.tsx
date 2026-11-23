"use client";

// =============================================================================
// QuestionPreferences  —  the ⋮ menu next to each question
//
//   Required (switch) · Move up · Move down · Delete
//
// It is the only way to reach these actions on mobile, where the ↑ ↓ 🗑
// side buttons are hidden. It owns no state: every item calls a function
// from the parent (QuestionCard → useQuestions).
// =============================================================================

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { ArrowDown, ArrowUp, Asterisk, Trash } from "lucide-react";
import { ReactNode } from "react";

export function QuestionPreferences({
  trigger,
  required = false,
  isFirst = false,
  isLast = false,
  order,
  orderChange,
  setRequired,
  onDelete,
}: {
  trigger: ReactNode; // the button that opens the menu (the ⋮ icon)
  required: boolean;
  isFirst?: boolean; // disables "Move up"
  isLast?: boolean; // disables "Move down"
  order: number; // this question's position, passed to orderChange
  setRequired: (value: boolean) => void;
  orderChange: (move: "UP" | "DOWN", order: number) => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      {/* asChild: Radix doesn't add its own <button>; it gives its click
        handling to our `trigger` element instead */}
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>

      {/* side="left": the menu opens to the left of the ⋮ button */}
      <DropdownMenuContent className="w-48 bg-background" side="left">
        <DropdownMenuGroup>
          {/* Required: a switch inside the item, showing the current value */}
          <DropdownMenuItem className="gap-3 text-muted-foreground">
            <Asterisk className="size-4" />
            Required
            <Switch
              size="sm"
              checked={required}
              onCheckedChange={(v) => setRequired(v)}
              className="ml-auto"
            />
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => orderChange("UP", order)}
            disabled={isFirst}
            className="gap-3 text-muted-foreground"
          >
            <ArrowUp className="size-4" />
            Move up
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => orderChange("DOWN", order)}
            disabled={isLast}
            className="gap-3 text-muted-foreground"
          >
            <ArrowDown className="size-4" />
            Move down
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onDelete}
            className="gap-3 text-muted-foreground"
          >
            <Trash className="size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
