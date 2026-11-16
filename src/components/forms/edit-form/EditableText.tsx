import { cn } from "cn";
import { useEffect, useRef } from "react";

export const EditableText = ({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  className?: string;
}) => {
  const fieldClasses = cn(
    "w-full resize-none rounded-md bg-transparent py-1 pr-8  outline-none transition-colors",
    "field-sizing-content",
    "placeholder:text-muted-foreground/30",
    className,
  );

  return (
    <div className="">
      <input
        value={value}
        placeholder={"Form title"}
        autoFocus
        className={fieldClasses}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
        }}
      />
    </div>
  );
};

export const EditableTextField = ({
  value,
  onChange,
  className,
  questionId,
}: {
  value: string;
  onChange: (questionId: string, value: string) => void;
  className?: string;
  questionId: string;
}) => {
  const fieldClasses = cn(
    "w-fit resize-none rounded-md bg-transparent py-1 text-lg font-semibold   outline-none transition-colors h-12",
    "field-sizing-content",
    "placeholder:text-muted-foreground/30",
    className,
  );

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
    inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); 
  }, []);

  return (
    <div className="">
      <input
        ref={inputRef}
        autoFocus={true}
        value={value}
        placeholder={"Type your question..."}
        className={fieldClasses}
        onChange={(e) => onChange(questionId, e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
        }}
      />
    </div>
  );
};
