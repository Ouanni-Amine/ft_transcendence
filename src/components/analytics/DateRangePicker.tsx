"use client";

import { ChevronDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { DateRange } from "react-day-picker";
import type { AnalyticsRange } from "@/schemas/analytics.schema";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type DateRangePickerProps = {
  range: AnalyticsRange;
  from?: string;
  to?: string;
};

const presets: { value: Exclude<AnalyticsRange, "custom">; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
];

function rangeLabel(range: AnalyticsRange, from?: string, to?: string) {
  if (range === "custom" && from && to) {
    return `${from} – ${to}`;
  }

  return presets.find((preset) => preset.value === range)?.label ?? "Custom range";
}

function toCalendarDate(value?: string) {
  if (!value) return undefined;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

function toDraftRange(from?: string, to?: string): DateRange | undefined {
  const fromDate = toCalendarDate(from);
  if (!fromDate) return undefined;

  return {
    from: fromDate,
    to: toCalendarDate(to),
  };
}

export default function DateRangePicker({
  range,
  from,
  to,
}: DateRangePickerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [draftRange, setDraftRange] = useState<DateRange | undefined>(() =>
    toDraftRange(from, to),
  );

  useEffect(() => {
    setDraftRange(toDraftRange(from, to));
  }, [from, to]);

  function choosePreset(nextRange: Exclude<AnalyticsRange, "custom">) {
    const params = new URLSearchParams(searchParams.toString());

    if (draftRange) setDraftRange(undefined);

    params.set("range", nextRange);
    params.delete("from");
    params.delete("to");

    router.push(`${pathname}?${params.toString()}`);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          {rangeLabel(range, from, to)}
          <ChevronDown className="size-3.5" strokeWidth={1.75} />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-52 p-1">
        <div className="space-y-0.5">
          {presets.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => choosePreset(preset.value)}
              className="flex h-8 w-full items-center rounded-md px-2 text-left text-sm text-foreground hover:bg-accent"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            disabled
            className="flex h-8 w-full items-center rounded-md px-2 text-left text-sm text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            Custom range
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
