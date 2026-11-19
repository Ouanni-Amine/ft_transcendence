"use client";

import { Button } from "@/components/ui/button";
import { capitalizeFirstChar } from "@/lib/utils";
import { FormResponse } from "@/server/actions/form.actions";
import { ExternalLink, ScanSearch } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import SubmissionsTab from "./SubmissionsTab";
import InsightTab from "./InsightTab";
import CopyButton from "@/components/ui-custom/CopyButton";
import Link from "next/link";
import { Insights } from "@/generated/prisma/client";

export const FormsSubClientPage = ({
  form,
  visits,
}: {
  form: FormResponse;
  visits: number;
}) => {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  const router = useRouter();
  const [transition, startTrasnition] = useTransition();
  const [activeTab, setActiveTab] = useState<string>(tab ?? "submissions");
  const pathname = usePathname();

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "" || value === "ALL") params.delete(key);
    else params.set(key, value);

    if (key !== "page") params.delete("page");

    startTrasnition(() => {
      router.push(pathname + "?" + params.toString());
    });
  };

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
          <Link href={`/f/${form.id}?preview=1`} about="_blank">
            <Button variant={"ghost"}>
              {" "}
              <ExternalLink /> Preview
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b">
        <Tabs
          defaultValue="submissions"
          onValueChange={(v) => {
            setActiveTab(v);
            updateUrl("tab", v);
          }}
        >
          <TabsList variant="line" className="px-0">
            <TabsTrigger value="submissions" className="px-0">
              Submissions{" "}
              <span className="text-muted-foreground">{form.total}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {activeTab === "submissions" ? (
        <SubmissionsTab form={form} visits={visits} />
      ) : (
        <InsightTab />
      )}
    </main>
  );
};

export default FormsSubClientPage;
