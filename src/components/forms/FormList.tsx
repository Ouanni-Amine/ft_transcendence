"use client";

import { FormItem } from "@/server/actions/form.actions";
import { Button } from "../ui/button";
import {
  Dice1,
  Dot,
  EllipseIcon,
  Ellipsis,
  Option,
  Pen,
  Plus,
  Search,
  Trash,
  X,
} from "lucide-react";
import { JSX, useEffect, useState } from "react";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { FormStatus } from "@/generated/prisma/enums";

const statusArr = ["ALL", "DRAFT", "PUBLISHED", "CLOSED"];
type FormsStatusWithAll = FormStatus | "ALL";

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
    <div className="flex justify-between items-center p-4">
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

const FormsList = ({ forms }: { forms: FormItem[] }) => {
  const [avtiveFilter, setActiveFilter] = useState<FormsStatusWithAll>("ALL");
  const [searchValue, setSearchValue] = useState<string>("");

  const [filteredForms, setFilteredForms] = useState<FormItem[]>(forms);

  useEffect(() => {
    let tmp: FormItem[];
    if (avtiveFilter == "ALL")
      tmp = forms.filter((form) =>
        form.title.toLowerCase().includes(searchValue.toLowerCase()),
      );
    else tmp = forms.filter((form) => form.status == avtiveFilter);
    setFilteredForms(tmp);
  }, [searchValue, avtiveFilter]);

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
                variant={avtiveFilter == status ? "secondary" : "ghost"}
                onClick={() => {
                  setActiveFilter(status as FormsStatusWithAll);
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
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          ></Input>
        </div>
      </div>

      <div className="flex flex-col">
        {filteredForms.map((form, index) => {
          return (
            <div
              className={cn(
                "border",
                index == 0 ? "rounded-t-lg" : "border border-t-0",
                index == forms.length - 1 ? "rounded-b-lg" : "",
              )}
            >
              <FormCard form={form} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FormsList;
