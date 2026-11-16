"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { ArrowDown, ArrowUp, Asterisk, Copy } from "lucide-react";
import { ReactNode } from "react";
import { QUESTION_TYPE } from "../EditForm";
import { QuestionType } from "@/generated/prisma/enums";

export function QuestionPreferences({
  trigger,
  required = false,
  isFirst = false,
  isLast = false,
  order,
  orderChange,
  setRequired,
  setType,
  type
}: {
  trigger: ReactNode;
  required: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  order : number;
  setRequired: (value: boolean) => void;
  orderChange : (move: "UP" | "DOWN", order: number) => void;
  setType : (newVal : QuestionType) => void;
  type : string;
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
            <Switch size="sm" checked={required} onCheckedChange={v => setRequired(v)} className="ml-auto" />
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
      <DropdownMenuItem>
          <NativeSelect
          value={type}
          onChange={(e) => setType(e.target.value as QuestionType)}
        >
          {QUESTION_TYPE.map((qt) => (
            <NativeSelectOption key={qt} value={qt}>
              {qt.toLowerCase()}
            </NativeSelectOption>
          ))}
        </NativeSelect>
   
      </DropdownMenuItem>

        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
