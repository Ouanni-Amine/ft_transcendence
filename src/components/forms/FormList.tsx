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
  Loader,
  Pen,
  Plus,
  Search,
  Trash,
  X,
} from "lucide-react";
import { Dispatch, JSX, SetStateAction, useState, useTransition } from "react";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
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
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { toast } from "sonner";
import { Spinner } from "../ui/spinner";
import { Form } from "@/generated/prisma/client";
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

const FormCard = ({
  form,
  orgId,
}: {
  form: FormItem;
  orgId: string;
}): JSX.Element => {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleDelete = (id: string) => {
    // true once the user clicked Undo OR the delete already started,
    // so the delete can never run twice
    let handled = false;

    setIsPending(true); // fade the row while the user can still undo

    const deleteForReal = async () => {
      if (handled) return;
      handled = true;

      const ok = await deleteForm(id);
      if (ok) {
        // Keep the row faded: it disappears when the fresh list arrives
        toast.success("Form deleted permanently");
      } else {
        setIsPending(false); // show it again
        toast.error("Could not delete the form");
      }
    };

    toast("Form will be deleted", {
      duration: 5000,
      action: {
        label: "Undo",
        onClick: () => {
          handled = true;
          setIsPending(false);
        },
      },
      // The toast can close in two ways, and both must delete the form:
      onAutoClose: deleteForReal, // the 5 seconds ran out
      onDismiss: deleteForReal, // the user closed it (✕ button or swipe)
    });
  };

  const handleUpdateStatus = async (newStatus: FormStatus) => {
    setIsPending(true);
    const val = await updateFormStatus(form.id, newStatus);
    setIsPending(false);
  };
  return (
    <div
      className={cn(
        "flex justify-between items-center p-4 rounded-lg border",
        isPending ? "pointer-events-none opacity-20" : "opacity-100",
      )}
    >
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
            <DropdownMenuItem
              className="w-full justify-start"
              onClick={() =>
                router.push(`/organizations/${orgId}/forms/${form.id}/edit`)
              }
            >
              <Pen /> Edit
            </DropdownMenuItem>
            {form.status == "PUBLISHED" && (
              <DropdownMenuItem
                className="w-full justify-start"
                onClick={() => handleUpdateStatus("CLOSED")}
              >
                <X /> Close form
              </DropdownMenuItem>
            )}
            {form.status == "DRAFT" && (
              <DropdownMenuItem
                className="w-full justify-start"
                onClick={() => handleUpdateStatus("PUBLISHED")}
              >
                <ArrowUp /> Publish form
              </DropdownMenuItem>
            )}

            {form.status == "CLOSED" && (
              <DropdownMenuItem
                className="w-full justify-start"
                onClick={() => handleUpdateStatus("PUBLISHED")}
              >
                <Loader /> Republish
              </DropdownMenuItem>
            )}
            <DropdownMenuItem className="w-full justify-start">
              <Copy /> Copy Link
            </DropdownMenuItem>

            <DropdownMenuItem className="w-full justify-start">
              <Eye /> Preview
            </DropdownMenuItem>

            <DropdownMenuItem
              className="w-full justify-start text-destructive"
              onClick={() => handleDelete(form.id)}
            >
              <Trash /> Delete
            </DropdownMenuItem>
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
      orgId: "1",
      userId: "1",
    });
    if (!res.status) {
      toast("Failed to create the form");
    } else {
      toast("Form created succssfuly");
      router.push(pathname + "/" + res.form?.id + "/edit");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-col">
          <span className="text-xl font-semibold">Forms</span>
          <span className="text-sm font-light">
            <span>{forms[0]?.totalForms ?? 0}</span>
            <span> forms found</span>
          </span>
        </div>

        <div>
          <Button
            className={cn("space-x-1")}
            disabled={loading}
            onClick={handleNewForm}
          >
            {!loading && <Plus />}
            {loading && <Spinner />}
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
              <FormCard form={form} orgId={orgId} />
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
