"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createColumnHelper,
  tableFeatures,
  useTable,
  type CellData,
  type ColumnDef,
  type RowData,
  type TableFeatures,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Meta } from "@/types/api";

import { EmptyState, type EmptyStateProps } from "./empty-state";
import { ErrorState } from "./error-state";
import { useSetListParams } from "./use-list-params";

declare module "@tanstack/table-core" {
  // Column meta used by DataTable: per-column classes (e.g. right-align money).
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<in out TFeatures extends TableFeatures, in out TData extends RowData, TValue extends CellData = CellData> {
    /** Applied to the <th> and every <td> of this column. */
    className?: string;
    /** Applied to the <th> only. */
    headerClassName?: string;
    /** Lines the cell shows (e.g. name + email). The loading skeleton copies it so rows do not jump. Default 1. */
    skeletonLines?: 1 | 2;
  }
}

/** TanStack Table v9 features used by every DataTable (core only; paging is server-side). */
export const dataTableFeatures = tableFeatures({});
export type DataTableFeatures = typeof dataTableFeatures;

/** Column type for DataTable. */
// TanStack's own helpers type the value slot as `any` so columns with different value types fit in one array.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>;

/**
 * Typed column helper:
 *   const col = columnHelper<Invoice>();
 *   const columns = col.columns([
 *     col.accessor("number", { header: "Number" }),
 *     col.display({ id: "total", header: "Total", cell: ({ row }) => <Money amount={row.original.total} /> }),
 *   ]);
 */
export function columnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}

const PAGE_SIZES = [10, 20, 50, 100] as const;

export interface DataTableProps<TData extends RowData> {
  /** Define at module scope or with useMemo so the reference is stable. */
  columns: DataTableColumn<TData>[];
  data: TData[] | undefined;
  /** `meta` from the list response; enables the pager and total count. */
  meta?: Meta;
  isLoading?: boolean;
  /** True while a new page loads with placeholder data; dims the rows. */
  isFetching?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Row click handler. Clicks on buttons/links inside a cell do not trigger it. */
  onRowClick?: (row: TData) => void;
  /** Makes the row navigate to this URL (keyboard accessible). */
  rowHref?: (row: TData) => string;
  getRowId?: (row: TData, index: number) => string;
  /** Empty state when there are no rows (not loading, no error). */
  empty?: EmptyStateProps;
  /** Number of skeleton rows while loading. Default 5. */
  skeletonRows?: number;
  /** Show page-size select. Default true. */
  pageSizeSelect?: boolean;
  /** Noun for the total, e.g. "invoices". Default "results". */
  itemLabel?: string;
  className?: string;
}

/** Varied bar widths so the skeleton reads like real text, not a grid of equal blocks. */
const SKELETON_WIDTHS = ["w-28", "w-36", "w-20", "w-24", "w-16", "w-24", "w-20"];

const INTERACTIVE = "a,button,input,select,textarea,label,[role=checkbox],[role=menuitem],[data-row-click-ignore]";

export function DataTable<TData extends RowData>({
  columns,
  data,
  meta,
  isLoading,
  isFetching,
  error,
  onRetry,
  onRowClick,
  rowHref,
  getRowId,
  empty,
  skeletonRows = 5,
  pageSizeSelect = true,
  itemLabel = "results",
  className,
}: DataTableProps<TData>) {
  const router = useRouter();
  const rows = data ?? EMPTY;
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: rows as TData[],
    getRowId,
  });

  const clickable = !!(onRowClick || rowHref);
  const activate = (original: TData) => {
    if (onRowClick) onRowClick(original);
    else if (rowHref) router.push(rowHref(original));
  };

  const headerGroups = table.getHeaderGroups();
  const colCount = Math.max(columns.length, 1);
  const showError = !!error && !isLoading;
  const showEmpty = !isLoading && !error && rows.length === 0;

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader>
            {headerGroups.map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => {
                  const m = header.column.columnDef.meta;
                  return (
                    <TableHead key={header.id} className={cn(m?.className, m?.headerClassName)}>
                      {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className={cn(isFetching && !isLoading && "opacity-60 transition-opacity")}>
            {isLoading &&
              Array.from({ length: skeletonRows }).map((_, i) => (
                <TableRow key={`sk-${i}`} className="hover:bg-transparent" aria-hidden>
                  {headerGroups[headerGroups.length - 1]?.headers.map((header, j) => {
                    const m = header.column.columnDef.meta;
                    // Same alignment and line count as the real cell, so loading and loaded rows match.
                    const right = m?.className?.includes("text-right");
                    return (
                      <TableCell key={header.id} className={m?.className}>
                        <div className={cn("grid gap-1.5", right && "justify-items-end")}>
                          <Skeleton className={cn("h-4", SKELETON_WIDTHS[j % SKELETON_WIDTHS.length])} />
                          {m?.skeletonLines === 2 && <Skeleton className="h-3 w-32" />}
                        </div>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}

            {showError && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={colCount} className="p-0 whitespace-normal">
                  <ErrorState title="Could not load data" error={error} onRetry={onRetry} />
                </TableCell>
              </TableRow>
            )}

            {showEmpty && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={colCount} className="p-0 whitespace-normal">
                  <EmptyState {...empty} />
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              !error &&
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    clickable &&
                      "cursor-pointer hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  )}
                  tabIndex={clickable ? 0 : undefined}
                  onClick={
                    clickable
                      ? (e) => {
                          if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
                          activate(row.original);
                        }
                      : undefined
                  }
                  onKeyDown={
                    clickable
                      ? (e) => {
                          if (e.key === "Enter" && e.target === e.currentTarget) activate(row.original);
                        }
                      : undefined
                  }
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
      {meta && !error && (meta.total > 0 || meta.page > 1) && (
        <DataTablePagination meta={meta} pageSizeSelect={pageSizeSelect} itemLabel={itemLabel} />
      )}
    </div>
  );
}

const EMPTY: never[] = [];

/** Pager that reads/writes `page` and `limit` URL params. Exported for custom tables. */
export function DataTablePagination({
  meta,
  pageSizeSelect = true,
  itemLabel = "results",
}: {
  meta: Meta;
  pageSizeSelect?: boolean;
  itemLabel?: string;
}) {
  const setParams = useSetListParams();
  const { page, limit, total } = meta;
  const totalPages = Math.max(meta.totalPages || Math.ceil(total / Math.max(limit, 1)), 1);
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
      <p className="tabular">
        {start}–{end} of {total.toLocaleString("en-US")} {itemLabel}
      </p>
      <div className="flex items-center gap-2">
        {pageSizeSelect && (
          <Select value={String(limit)} onValueChange={(v) => setParams({ limit: v, page: null }, { resetPage: true })}>
            <SelectTrigger size="sm" className="w-[4.5rem]" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <span className="tabular px-1">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => setParams({ page: page - 1 <= 1 ? null : page - 1 })}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => setParams({ page: page + 1 })}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}

/** Link styled for table cells; row click ignores it. */
export function TableLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("font-medium text-foreground hover:text-primary hover:underline", className)}>
      {children}
    </Link>
  );
}
