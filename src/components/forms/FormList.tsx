"use client";

import {
  createNewForm,
  deleteForm,
  updateFormStatus,
  type FormItem,
} from "@/server/actions/form.actions";
import { Button } from "../ui/button";
import {
  ArrowUp,
  Copy,
  Ellipsis,
  Eye,
  Filter,
  Loader,
  Pen,
  Plus,
  SearchIcon,
  Trash,
  X,
} from "lucide-react";
import { JSX, useEffect, useState } from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import type { FormStatus } from "@/generated/prisma/enums";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { toast } from "sonner";
import { Form } from "@/generated/prisma/client";
import { useForm } from "@/contexts/FormActionsContext";
import FormCard from "./form-list/FormCard";
const statusArr = ["ALL", "DRAFT", "PUBLISHED", "CLOSED"];
export type FormsStatusWithAll = FormStatus | "ALL";



// Returns e.g. [1, "...", 4, 5, 6, "...", 10]
function getPages(page: number, totalPages: number): (number | "...")[] {
  const pages: (number | "...")[] = [];

  for (let i = 1; i <= totalPages; i++) {
    const isFirst = i === 1;
    const isLast = i === totalPages;
    const isNearCurrent = Math.abs(i - page) <= 1; // current page ±1

    if (isFirst || isLast || isNearCurrent) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("..."); // only one "..." per gap
    }
  }

  return pages;
}

const PaginationSection = ({
  addPagination,
  page,
  total,
}: {
  page: number;
  total: number; // number of pages
  addPagination: (key: string, value: string) => void;
}): JSX.Element | null => {
  // Nothing to paginate when everything fits on one page
  if (total <= 1) return null;

  const goTo = (target: number) => {
    if (target < 1 || target > total) return;
    addPagination("page", String(target));
  };
  return (
    <Pagination>
      <PaginationContent>
        {/* Previous: once, before the numbers */}
        <PaginationItem>
          <PaginationPrevious
            href="#"
            onClick={(e) => {
              e.preventDefault();
              goTo(page - 1);
            }}
          />
        </PaginationItem>

        {getPages(page, total).map((item, index) =>
          item === "..." ? (
            <PaginationItem key={`dots-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink
                href="#"
                isActive={item === page}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(item);
                }}
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        {/* Next: once, after the numbers */}
        <PaginationItem>
          <PaginationNext
            href="#"
            onClick={(e) => {
              e.preventDefault();
              goTo(page + 1);
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

const FormsList = ({ forms, orgId }: { forms: FormItem[]; orgId: string }) => {
  const router = useRouter();
  // Current URL path, e.g. "/organizations/1/forms" (no hardcoded "/forms")
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read filters straight from the URL on every render (no copy in state)
  const activeFilter = searchParams.get("status") ?? "ALL";
  const searchQuery = searchParams.get("q");
  const page = Number(searchParams.get("page") ?? "1");
  const [searchVal, setSearchVal] = useState(searchQuery);
  const [loading, setLoading] = useState(false);

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "" || value === "ALL") params.delete(key);
    else params.set(key, value);

    // A new filter or search starts again from page 1
    if (key !== "page") params.delete("page");

    router.push(pathname + "?" + params.toString());
  };

  const handleNewForm = async () => {
    setLoading(true);
    const res: { status: boolean; form: Form | null } = await createNewForm({
      orgId: orgId,
    });
    if (!res.status) {
      toast("Failed to create the form");
    } else {
      router.push(pathname + "/" + res.form?.id + "/edit");
    }
    setLoading(false);
  };

  // Put the "New form" button in the top bar
  const { setActions } = useForm();

  useEffect(() => {
    setActions({ page: "list", onCreate: handleNewForm, creating: loading });
    // handleNewForm only uses orgId and pathname, so re-send when they change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, orgId, pathname]);

  // Leaving the page → remove the button
  useEffect(() => {
    return () => setActions(null);
  }, [setActions]);

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-row justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xl font-semibold">Organization forms</span>
          <Button variant={"ghost"} className="">
            <Plus />{" "}
          </Button>
          <Button variant={"ghost"}>
            <SearchIcon />
          </Button>
          <Button variant={"ghost"}>
            <Filter />
          </Button>
          <span className="text-sm font-light">
            {/* <span>{forms[0]?.totalForms ?? 0}</span>
            <span> forms found</span> */}
          </span>
        </div>

        <div className="flex flex-row gap-1">
          {statusArr.map((status) => {
            return (
              <Button
                key={status}
                className={cn(
                  activeFilter === status ? "border border-black" : "",
                )}
                variant={activeFilter == status ? "secondary" : "ghost"}
                onClick={() => {
                  updateUrl("status", status);
                }}
              >
                {status.toLocaleLowerCase()}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between"></div>

      <div className="flex flex-col gap-2">
        {forms.map((form) => {
          return (
            <div key={form.id}>
              <FormCard form={form} />
            </div>
          );
        })}
      </div>

      <PaginationSection
        addPagination={updateUrl}
        page={page}
        total={forms[0]?.totalPages ?? 0}
      />
    </div>
  );
};

export default FormsList;
