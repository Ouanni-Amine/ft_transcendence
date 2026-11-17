"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
} from "@/components/ui/native-select";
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
  trigger: ReactNode;
  required: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  order: number;
  setRequired: (value: boolean) => void;
  orderChange: (move: "UP" | "DOWN", order: number) => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>

      <DropdownMenuContent className="w-48 bg-background" side="left">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onSelect={(e) => e.preventDefault()}
            className="gap-3 text-muted-foreground"
          >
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
