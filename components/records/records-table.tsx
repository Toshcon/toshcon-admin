"use client";

import { useMemo, useState } from "react";
import { useTable, type ColumnDef, type PaginationState, type SortingState } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { recordTableFeatures, type RecordTableFeatures } from "./table-features";

export interface RecordFilter<T> {
  id: string;
  label: string;
  allLabel: string;
  options: { value: string; label: string }[];
  matches: (record: T, value: string) => boolean;
}

const pageSizes = [10, 20, 50].map((value) => ({ value, label: String(value) }));

export function RecordsPageHeader({ title, description, sample = true }: { title: string; description: string; sample?: boolean }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {sample && <Badge variant="outline">Sample data</Badge>}
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function RecordsTable<T extends { id: string }>({
  data,
  columns,
  entityName,
  searchPlaceholder,
  searchText,
  filters,
}: {
  data: T[];
  columns: ColumnDef<RecordTableFeatures, T>[];
  entityName: string;
  searchPlaceholder: string;
  searchText: (record: T) => string;
  filters: RecordFilter<T>[];
}) {
  const [query, setQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const filteredData = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return data.filter((record) => {
      const text = searchText(record).toLowerCase();
      return terms.every((term) => text.includes(term)) && filters.every((filter) => {
        const value = selectedFilters[filter.id] ?? "all";
        return value === "all" || filter.matches(record, value);
      });
    });
  }, [data, query, selectedFilters, filters, searchText]);

  const table = useTable({
    features: recordTableFeatures,
    data: filteredData,
    columns,
    getRowId: (record) => record.id,
    defaultColumn: { sortFn: "alphanumeric" },
    autoResetPageIndex: false,
    state: { sorting, pagination },
    onSortingChange: (updater) => {
      setSorting(updater);
      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
    onPaginationChange: setPagination,
  });

  const rows = table.getRowModel().rows;
  const hasFilters = query.length > 0 || Object.values(selectedFilters).some((value) => value !== "all");

  function resetFilters() {
    setQuery("");
    setSelectedFilters({});
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }

  return (
    <Card className="min-w-0">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="search"
            aria-label={`Search ${entityName}`}
            placeholder={searchPlaceholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
            className="w-full sm:max-w-xs"
          />
          {filters.map((filter) => {
            const items = [{ value: "all", label: filter.allLabel }, ...filter.options];
            return (
              <Select
                key={filter.id}
                items={items}
                value={selectedFilters[filter.id] ?? "all"}
                onValueChange={(value) => {
                  if (typeof value !== "string") return;
                  setSelectedFilters((current) => ({ ...current, [filter.id]: value }));
                  setPagination((current) => ({ ...current, pageIndex: 0 }));
                }}
              >
                <SelectTrigger aria-label={filter.label} className="w-36 sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                </SelectContent>
              </Select>
            );
          })}
          {hasFilters && <Button variant="ghost" onClick={resetFilters}>Clear filters</Button>}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Table className="min-w-[850px]">
          <TableCaption className="sr-only">{entityName} records with sorting and pagination</TableCaption>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const sort = header.column.getIsSorted();
                  const SortIcon = sort === "asc" ? ArrowUp : sort === "desc" ? ArrowDown : ArrowUpDown;
                  return (
                    <TableHead key={header.id} className="px-4" aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : undefined}>
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <Button variant="ghost" size="sm" className="-ml-2" onClick={header.column.getToggleSortingHandler()}>
                          <table.FlexRender header={header} />
                          <SortIcon className="size-3.5" />
                        </Button>
                      ) : <table.FlexRender header={header} />}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-3"><table.FlexRender cell={cell} /></TableCell>
                ))}
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center">
                  <p>No {entityName} found.</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" role="status">
          Showing {filteredData.length ? pagination.pageIndex * pagination.pageSize + 1 : 0}–{Math.min((pagination.pageIndex + 1) * pagination.pageSize, filteredData.length)} of {filteredData.length} {entityName}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <Select items={pageSizes} value={pagination.pageSize} onValueChange={(value) => {
              if (typeof value === "number") setPagination({ pageIndex: 0, pageSize: value });
            }}>
              <SelectTrigger aria-label="Rows per page" className="w-20"><SelectValue /></SelectTrigger>
              <SelectContent>{pageSizes.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Pagination className="mx-0 w-auto" aria-label={`${entityName} pagination`}>
            <PaginationContent>
              <PaginationItem><Button variant="outline" size="sm" aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft /></Button></PaginationItem>
              <PaginationItem><span className="px-2 text-sm">Page {pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}</span></PaginationItem>
              <PaginationItem><Button variant="outline" size="sm" aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight /></Button></PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardFooter>
    </Card>
  );
}
