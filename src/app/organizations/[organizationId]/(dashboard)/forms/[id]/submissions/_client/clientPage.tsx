"use client";

import { Button } from "@/components/ui/button";
import { capitalizeFirstChar } from "@/lib/utils";
import { FormResponse } from "@/server/actions/form.actions";
import { ExternalLink } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SubmissionsTab from "./SubmissionsTab";
import CopyButton from "@/components/ui-custom/CopyButton";
import Link from "next/link";

export const FormsSubClientPage = ({
  form,
  visits,
  canDelete,
}: {
  form: FormResponse;
  visits: number;
  canDelete: boolean; // only admins can delete submissions
}) => {
  return (
    <main data-full-width className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg font-bold truncate">{form.title}</span>
          <span className="text-muted-foreground font-medium">
            {capitalizeFirstChar(form.status.toLocaleLowerCase())}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <CopyButton
            label="Copy link"
            textToCopy={`${process.env.NEXT_PUBLIC_URL}/f/${form.id}`}
          />
          <Link href={`/f/${form.id}?preview=1`} target="_blank">
            <Button variant={"ghost"}>
              {" "}
              <ExternalLink /> Preview
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b">
        <Tabs value="submissions">
          <TabsList variant="line" className="px-0">
            <TabsTrigger value="submissions" className="px-0">
              Submissions{" "}
              <span className="text-muted-foreground">{form.total}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <SubmissionsTab form={form} visits={visits} canDelete={canDelete} />
    </main>
  );
};

export default FormsSubClientPage;
