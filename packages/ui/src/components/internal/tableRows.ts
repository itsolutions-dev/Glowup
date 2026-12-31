import { useMemo, useState } from "react";

// What `Table` and `DataGrid` share about their rows: paging, the selected
// ones, and which cells are empty.

/** `null`, `undefined`, `""` and `false` are empty cells; `0` is a value. */
export const isEmptyCell = (value: unknown) =>
  value === null || value === undefined || value === "" || value === false;

/** The indexes to draw as selected, given one or several. */
export const useSelectedRows = (selected: number | number[] | undefined) =>
  useMemo(
    () => new Set(typeof selected === "number" ? [selected] : (selected ?? [])),
    [selected],
  );

/**
 * The page of `data` to draw. A `rowsPerPage` that is not a positive number
 * (left out, `0`, `NaN`, `Infinity`) is no paging: every row, one page.
 */
export const usePagedRows = <T>(data: T[], rowsPerPage: number | undefined) => {
  const paged =
    rowsPerPage !== undefined &&
    Number.isFinite(rowsPerPage) &&
    rowsPerPage > 0;
  const perPage = paged ? Math.floor(rowsPerPage) || 1 : 0;
  const totalPages = paged ? Math.max(1, Math.ceil(data.length / perPage)) : 1;

  const [page, setPage] = useState(1);
  // Back to the first page when the rows are paged differently or are others.
  // Compared by count, not by identity: a `data` array built inline in the
  // parent's render is a new array every time, and would pin the table to
  // page 1 whatever the user did.
  const [paging, setPaging] = useState({ perPage, rows: data.length });
  if (paging.perPage !== perPage || paging.rows !== data.length) {
    setPaging({ perPage, rows: data.length });
    setPage(1);
  }
  const current = Math.min(page, totalPages);
  const start = (current - 1) * perPage;
  const rows = useMemo(
    () => (paged ? data.slice(start, start + perPage) : data),
    [paged, data, start, perPage],
  );
  return { paged, current, totalPages, start, rows, setPage };
};
