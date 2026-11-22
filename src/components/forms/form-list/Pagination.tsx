import { JSX } from "react/jsx-runtime";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";


export function getPages(page: number, totalPages: number): (number | "...")[] {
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

export const PaginationSection = ({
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