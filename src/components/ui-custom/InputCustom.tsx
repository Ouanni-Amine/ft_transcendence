import React from "react";
import { Input } from "../ui/input";

type InputCustomProps = {
  iconUsed?: React.ReactNode;
} & React.ComponentProps<"input">;

// The shadcn <Input> with an optional icon inside it, on the left.
// The icon must be `absolute left-3` (see iconClass in QuestionCard) and the
// input needs pl-9 so the text doesn't go under it. Every other prop
// (value, onChange, placeholder, maxLength...) is passed to the <Input>.
export const InputCustom = ({ iconUsed, ...props }: InputCustomProps) => {
  return (
    <div className="relative flex items-center w-full max-w-sm">
      {iconUsed}
      <Input {...props} />
    </div>
  );
};

export default InputCustom;
