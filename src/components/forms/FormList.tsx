"use client";

import type { FormItem } from "@/server/actions/form.actions";
import { Button } from "../ui/button";
import {
  Ellipsis,
  Pen,
  Plus,
  Search,
  Trash,
  X,
} from "lucide-react";
import { JSX, useState } from "react";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";

const statusArr = ["ALL", "DRAFT", "PUBLISHED", "CLOSED"];
export type FormsStatusWithAll = FormStatus | "ALL";

const FormStatusBadge = ({ st }: { st: FormStatus }) => {
  switch (st) {
    case "CLOSED":
      return (
        <Badge variant="outline" className="bg-orange-500/20 text-orange-500">
          {st}
        </Badge>
      );
      break;
    case "PUBLISHED":
      return (
        <Badge variant="outline" className="bg-green-500/20 text-green-500">
          {st}
        </Badge>
      );
      break;

    default:
      return (
        <Badge variant="outline" className="bg-gray-500/20 text-gray-500">
          {st}
        </Badge>
      );
  }
};

const FormCard = ({ form }: { form: FormItem }): JSX.Element => {
  return (
    <div className="flex justify-between items-center p-4 shadow-sm rounded-lg border">
      <div className="flex flex-col">
        <span className="text-md font-semibold"> {form.title} </span>
        <span className=" text-muted-foreground ">
          {" "}
          {form.createdBy} - Updated {form.updatedAt}
        </span>
      </div>

      <div className="flex gap-3 items-center">
        <span className="text-muted-foreground">
          {form.responses} responses
        </span>
        <FormStatusBadge st={form.status} />
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost">
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="">
            <Button className="w-full justify-start" variant="ghost">
              <Pen /> Edit
            </Button>
            {form.status == "PUBLISHED" && (
              <Button className="w-full justify-start" variant="ghost">
                <X /> Close form
              </Button>
            )}
            {form.status == "DRAFT" && (
              <Button className="w-full justify-start" variant="ghost">
                <X /> Publish form
              </Button>
            )}

            {form.status == "CLOSED" && (
              <Button className="w-full justify-start" variant="ghost">
                <X /> Republish
              </Button>
            )}

            <Button
              className="w-full justify-start text-destructive"
              variant="ghost"
            >
              <Trash /> Delete
            </Button>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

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

    
  )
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

const FormsList = ({ forms }: { forms: FormItem[] }) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read filters straight from the URL on every render (no copy in state)
  const activeFilter = searchParams.get("status") ?? "ALL";
  const searchQuery = searchParams.get("q");
  const page = Number(searchParams.get("page") ?? "1");
  const [searchVal, setSearchVal] = useState(searchQuery);

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "" || value === "ALL") params.delete(key);
    else params.set(key, value);

    // A new filter or search starts again from page 1
    if (key !== "page") params.delete("page");

    router.push("/forms?" + params.toString());
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-col">
          <span className="text-xl font-semibold">Forms</span>
          <span className="text-sm font-light">
            <span>{forms.length}</span>
            <span> forms in your organisation</span>
          </span>
        </div>

        <div>
          <Button className="space-x-1">
            <Plus />
            New form
          </Button>
        </div>
      </div>

      <div className="flex justify-between">
        <div className="flex flex-row gap-1">
          {statusArr.map((status) => {
            return (
              <Button
                key={status}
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

        <div className="relative">
          <Search className="absolute top-1/2 -translate-y-1/2  left-2.5 size-4" />
          <Input
            className="aboslute top-0 left-0 pl-8"
            placeholder="search..."
            value={searchVal || ""}
            onChange={(e) => {
              setSearchVal(e.target.value);
              if (e.target.value.trim().length == 0) updateUrl("q", "");
            }}
            onKeyDown={(e) => {
              if (e.key == "Enter") updateUrl("q", searchVal || "");
            }}
          ></Input>
        </div>
      </div>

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
