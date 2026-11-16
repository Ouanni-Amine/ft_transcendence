"use client";

import {
  FormWithQuestions,
  saveSubmission,
} from "@/server/actions/form.actions";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { ArrowRight, Asterisk } from "lucide-react";
import { isEmpty, isValidEmail } from "@/lib/utils";

import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { toast } from "sonner";
import { FieldElement } from "./responses/FieldElement";

const SubmitForm = ({ form }: { form: FormWithQuestions }) => {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const setAnswer = (questionId: string, value: string | string[]) => {
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };
  const questions = form.questions;

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    for (const q of questions) {
      if (q.required && isEmpty(answers[q.id])) newErrors[q.id] = "Required";
      else if (
        q.type == "EMAIL" &&
        !isEmpty(answers[q.id]) &&
        !isValidEmail(answers[q.id] as string)
      )
        newErrors[q.id] = "Invalid email";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fix the highlighted questions");
      return;
    }
    setIsSubmitting(true);
    const { ok, error } = await saveSubmission(form.id, answers);
    if (!ok) {
      toast.error(error);
    } else {
      // Next.js keeps this page (and its state) in memory, so if the user
      // comes back here we want an empty form, not the old answers.
      setAnswers({});
      setErrors({});
      setIsSubmitting(false);

      // Go to the thank-you page, and tell it which form to retake
      router.push(`/f/thank-you?formId=${form.id}`);
      return;
    }
    setIsSubmitting(false);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isSubmitting ? "opacity-20" : "opacity-100",
      )}
    >
        
      <div className=" rounded flex  gap-1 flex-col  mb-8 bg-background">
        <span className="text-2xl font-bold">{form.title}</span>
        <span className="text-md text-muted-foreground">
          {form.description}
        </span>
        <span className="text-muted-foreground flex items-center gap-1.5">
          {" "}
          <span className="flex items-center justify-center w-4 h-4 bg-accent rounded-full">
            <Asterisk className="size-3" />
          </span>{" "}
          Required
        </span>
      </div>
      <div className="flex flex-col gap-8">
        {questions.map((question) => (
          <div key={question.id} className=" flex  flex-col gap-1.5 rounded">
            <span className=" flex items-center gap-1.5">
              <span className="text-lg font-medium">{question.label}</span>
              {question.required && !errors[question.id] && (
                <span className="flex items-center justify-center w-4 h-4 bg-gray-300 rounded-full  ">
                  <Asterisk className="size-3" />
                </span>
              )}
              {errors[question.id] && (
                <span className="flex items-center gap-1.5 text-sm font-semibold text-destructive">
                  <span className="flex items-center justify-center w-4 h-4 bg-red-100 rounded-full  ">
                    <Asterisk className="size-3 font-bold" />
                  </span>{" "}
                  {errors[question.id]}
                </span>
              )}
            </span>
            {question.helpText && (
              <span className="text-sm text-muted-foreground">
                {question.helpText}
              </span>
            )}
            <div className="flex flex-col gap-1.5">
              <FieldElement
                question={question}
                value={answers[question.id]}
                onChange={(value) => setAnswer(question.id, value)}
              />
            </div>
          </div>
        ))}
      </div>

      <Button
        className="mt-2 h-10 w-fit"
        disabled={isSubmitting}
        onClick={handleSubmit}
      >
        Submit {isSubmitting ? <Spinner /> : <ArrowRight />}
      </Button>
    </div>
  );
};

export default SubmitForm;
