import { JSX } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export const PaginationSection = ({
  addPagination,
  page,
  total,
}: {
  page: number;
  total: number; 
  addPagination: (key: string, value: string) => void;
}): JSX.Element | null => {
  if (total <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2">
      <Button
        variant="ghost"
        disabled={page <= 1}
        onClick={() => addPagination("page", String(page - 1))}
      >
        <ChevronLeft />
        Previous
      </Button>
      <Button
        variant="ghost"
        disabled={page >= total}
        onClick={() => addPagination("page", String(page + 1))}
      >
        Next
        <ChevronRight />
      </Button>
    </div>
  );
};
