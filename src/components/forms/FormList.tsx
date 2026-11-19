"use client";

import { createNewForm, type FormItem } from "@/server/actions/form.actions";
import { Button } from "../ui/button";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  ClockArrowDown,
  ClockArrowUp,
  Filter,
  Plus,
  Search,
  SearchIcon,
} from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import type { FormStatus } from "@/generated/prisma/enums";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { toast } from "sonner";
import { Form } from "@/generated/prisma/client";
import { useForm } from "@/contexts/FormActionsContext";
import FormCard from "./form-list/FormCard";
import { PaginationSection } from "./form-list/Pagination";
import { Spinner } from "../ui/spinner";
import { Skeleton } from "../ui/skeleton";
import { PAGE_SIZE } from "@/types/forms.types";
import { capitalizeFirstChar } from "@/lib/utils";
import Input, { InputCustom } from "../ui-custom/InputCustom";
import { iconClass } from "./edit-form/QuestionCard";
const statusArr = ["ALL", "DRAFT", "PUBLISHED", "CLOSED"];
export type FormsStatusWithAll = FormStatus | "ALL";

const FormsList = ({ forms, orgId }: { forms: FormItem[]; orgId: string }) => {
  const router = useRouter();

  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [filtering, startTranition] = useTransition();
  const activeFilter = searchParams.get("status") ?? "ALL";
  const initialPressed: Record<string, boolean> = { [activeFilter]: true };
  const [pressedFilter, setPressed] =
    useState<Record<string, boolean>>(initialPressed);
  const searchQuery = searchParams.get("q");
  const page = Number(searchParams.get("page") ?? "1");
  const filterDate = searchParams.get("date");

  const initialDate: "asc" | "desc" = filterDate === "asc" ? "asc" : "desc";
  const [dateFilter, setDateFilter] = useState<"desc" | "asc">(initialDate);
  const [loading, setLoading] = useState(false);
  const [val, setVal] = useState(searchQuery ?? "");

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "" || value === "ALL") params.delete(key);
    else params.set(key, value);

    if (key !== "page") params.delete("page");

    startTranition(() => {
      router.push(pathname + "?" + params.toString());
    });
  };

  const handleNewForm = async () => {
    setLoading(true);
    const res = await createNewForm({
      orgId: orgId,
    });
    if (!res.status) {
      toast("Failed to create the form");
    } else {
      router.push(pathname + "/" + res.form?.id + "/edit");
    }
    setLoading(false);
  };

  const { setActions } = useForm();

  useEffect(() => {
    setActions({ page: "list", onCreate: handleNewForm, creating: loading });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, orgId, pathname]);

  useEffect(() => {
    return () => setActions(null);
  }, [setActions]);

  useEffect(() => {
    if (val.length == 0) {
      updateUrl("q", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [val]);

  return (
    <div className="flex flex-col gap-4 max-w-2xl mx-auto">
      <div className="flex flex-row justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xl font-semibold">Organization forms</span>
          <Button variant={"ghost"} className="" onClick={handleNewForm}>
            {loading ? <Spinner /> : <Plus />}
          </Button>

          <span className="text-sm font-light"></span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-full md:w-fit gap-2 items-center">
          <Input
            placeholder="Search..."
            value={val ?? ""}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(k) => {
              if (k.key == "Enter") {
                updateUrl("q", val);
              }
            }}
            disabled={filtering}
          />
          <Button
            variant={"secondary"}
            onClick={() => updateUrl("q", val)}
            disabled={filtering}
          >
            <SearchIcon />
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={"ghost"}
                onClick={() => {
                  const next = dateFilter === "desc" ? "asc" : "desc";
                  setDateFilter(next);
                  updateUrl("date", next);
                }}
              >
                {dateFilter != "desc" ? (
                  <ArrowDownWideNarrow />
                ) : (
                  <ArrowUpWideNarrow />
                )}
              </Button>
            </TooltipTrigger>

            <TooltipContent>Sort by creation date</TooltipContent>
          </Tooltip>
        </div>
        <div className="flex h-9 w-full sm:w-fit items-center gap-0.5 rounded-lg bg-muted p-1">
          {statusArr.map((status) => {
            const isActive = pressedFilter[status];

            return (
              <button
                key={status}
                type="button"
                disabled={filtering}
                onClick={() => {
                  setPressed({ [status]: true });
                  updateUrl("status", status);
                }}
                className={cn(
                  "relative flex h-7 flex-1 sm:flex-none justify-center items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-all",
                  "text-muted-foreground hover:text-foreground",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  "disabled:cursor-default",
                  isActive && "bg-background text-foreground shadow-sm",
                )}
              >
                {capitalizeFirstChar(status.toLowerCase())}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between"></div>

      {forms.length === 0 && !filtering && (
        <div className="text-2xl font font-semibold flex items-center justify-center">
          No form found
        </div>
      )}

      {!filtering && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {forms.map((form) => {
              return (
                <div key={form.id}>
                  <FormCard form={form} orgId={orgId} />
                </div>
              );
            })}
          </div>{" "}
          <PaginationSection
            addPagination={updateUrl}
            page={page}
            total={forms[0]?.totalPages ?? 0}
          />{" "}
        </div>
      )}

      {filtering && (
        <div className="flex flex-col gap-2 items-center">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
          <Skeleton className="h-12 rounded-lg w-85" />
        </div>
      )}
    </div>
  );
};

export default FormsList;
