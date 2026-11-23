"use client";

import type { FormWithQuestions } from "@/types/forms.types";

import { saveSubmission, updateFormInsight } from "@/server/actions/form.actions";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { ArrowRight, Asterisk } from "lucide-react";
import { isEmpty, isValidEmail } from "@/lib/utils";

import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { toast } from "sonner";
import { FieldElement } from "./responses/FieldElement";
import { H_POT, OPENED_AT } from "@/lib/constants";

const SubmitForm = ({ form }: { form: FormWithQuestions }) => {
  const countRef = useRef<boolean>(false);
  const timeRef = useRef(0);
  const qRef = useRef<Record<string, HTMLDivElement | null>>({});
  const searchParams = useSearchParams();
  const preview = searchParams.get("preview");
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fName, setFname] = useState("");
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
      else if (
        q.type == "NUMBER" &&
        !isEmpty(answers[q.id]) &&
        isNaN(Number(answers[q.id]))
      )
        newErrors[q.id] = "Invalid number";
    }

    setErrors(newErrors);

    const firstBad = questions.find((q) => newErrors[q.id]);
    if (firstBad) {
      qRef.current[firstBad.id]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

    if (Object.keys(newErrors).length > 0) {
      return;
    }
    if (preview) {
      setAnswers({});
      setErrors({});
      setIsSubmitting(false);
      router.push(`/f/thank-you?formId=${form.id}&preview=1`);
      return;
    }
    setIsSubmitting(true);

    const submitedAnswers = { ...answers };
    if (fName.length > 0) submitedAnswers[H_POT] = fName;
    submitedAnswers[OPENED_AT] = String(Date.now() - timeRef.current);
    const { ok, error } = await saveSubmission(form.id, submitedAnswers);
    if (!ok) {
      toast.error(error);
    } else {
      setAnswers({});
      setErrors({});
      setIsSubmitting(false);
      router.push(`/f/thank-you?formId=${form.id}`);
      return;
    }
    setIsSubmitting(false);
  };

  useEffect(() => {
    timeRef.current = Date.now();
  }, []);

  useEffect(() => {
    const updateInsight = async () => {
      await updateFormInsight(form.id);
    };
    if (preview) return;
    if (countRef.current) return;
    countRef.current = true;
    updateInsight();
  }, [form.id, preview]);

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isSubmitting ? "opacity-20" : "opacity-100",
      )}
    >
      <div className=" rounded flex  gap-1 flex-col  mb-8 bg-background">
        <span className="text-2xl font-bold">{form.title || "Untitled"}</span>
        <span className="text-muted-foreground flex items-center gap-1.5">
          {" "}
          <span className="flex items-center justify-center w-4 h-4 bg-gray-300 rounded-full  ">
            <Asterisk className="size-3" />
          </span>
          Required
        </span>
      </div>
      <div className="flex flex-col gap-8">
        <div aria-hidden="true" className="absolute left-[-9999px]">
          <input
            name="website"
            autoComplete="off"
            tabIndex={-1}
            value={fName}
            onChange={(e) => setFname(e.target.value)}
          />
        </div>
        {questions.map((question) => (
          <div
            key={question.id}
            ref={(el) => {
              qRef.current[question.id] = el;
            }}
            className=" flex  flex-col gap-1.5 rounded"
          >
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
