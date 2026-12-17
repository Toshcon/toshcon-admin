"use client";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Input,
  Pagination,
  PaginationContent,
  PaginationItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { Loader } from "@/components/shared/loader";
import { useMemo, useState } from "react";
import { useTable, type ColumnDef, type PaginationState, type SortingState } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ListFilter, RefreshCw, Search, X } from "lucide-react";
import { RecordSkeletonRow } from "@/components/records/loading";
import { recordTableFeatures, type RecordTableFeatures } from "./table-features";

export interface RecordFilter<T> {
  id: string;
  label: string;
  allLabel: string;
  triggerClassName?: string;
  options: { value: string; label: string }[];
  matches: (record: T, value: string) => boolean;
}

export interface RecordFieldFilter<T> {
  id: string;
  label: string;
  placeholder: string;
  options?: { value: string; label: string }[];
  matches: (record: T, value: string) => boolean;
}

export type RecordSearchField<T> = {
  id: string;
  label: string;
  matches: (record: T, value: string) => boolean;
} & ({ type: "text" } | { type: "select"; options: { value: string; label: string }[] });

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
  filterDropdownBelow = false,
  searchFields,
  fieldFilters,
  loading = false,
  error = "",
  onRetry,
  initialSorting = [{ id: "createdAt", desc: true }],
}: {
  data: T[];
  columns: ColumnDef<RecordTableFeatures, T>[];
  entityName: string;
  searchPlaceholder?: string;
  searchText?: (record: T) => string;
  filters?: RecordFilter<T>[];
  filterDropdownBelow?: boolean;
  searchFields?: RecordSearchField<T>[];
  fieldFilters?: RecordFieldFilter<T>[];
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  initialSorting?: SortingState;
}) {
  const [selectedFilterField, setSelectedFilterField] = useState(fieldFilters?.[0]?.id ?? "");
  const [fieldValue, setFieldValue] = useState("");
  const activeFilter = fieldFilters?.find((field) => field.id === selectedFilterField);
  const [query, setQuery] = useState("");
  const [selectedField, setSelectedField] = useState(searchFields?.[0]?.id ?? "");
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const activeField = searchFields?.find((field) => field.id === selectedField) ?? searchFields?.[0];
  const filteredData = useMemo(() => {
    if (activeFilter) {
      return fieldValue.trim() ? data.filter((record) => activeFilter.matches(record, fieldValue)) : data;
    }
    if (activeField) {
      const value = query.trim();
      return value ? data.filter((record) => activeField.matches(record, value)) : data;
    }
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return data.filter((record) => {
      const text = (searchText?.(record) ?? record.id).toLowerCase();
      return terms.every((term) => text.includes(term)) && (filters?.every((filter) => {
        const value = selectedFilters[filter.id] ?? "all";
        return value === "all" || filter.matches(record, value);
      }) ?? true);
    });
  }, [data, query, activeField, selectedFilters, filters, searchText, activeFilter, fieldValue]);

  const pageIndex = Math.min(pagination.pageIndex, Math.max(0, Math.ceil(filteredData.length / pagination.pageSize) - 1));

  const table = useTable({
    features: recordTableFeatures,
    data: filteredData,
    columns,
    getRowId: (record) => record.id,
    defaultColumn: { sortFn: "alphanumeric" },
    autoResetPageIndex: false,
    state: { sorting, pagination: { ...pagination, pageIndex } },
    onSortingChange: (updater) => {
      setSorting(updater);
      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
    onPaginationChange: (updater) => setPagination((current) => {
      const effective = { ...current, pageIndex };
      return typeof updater === "function" ? updater(effective) : updater;
    }),
  });

  const rows = table.getRowModel().rows;
  const hasFilters = activeFilter ? fieldValue.trim().length > 0 : query.trim().length > 0 || (!searchFields?.length && Object.values(selectedFilters).some((value) => value !== "all"));

  function resetFilters() {
    setFieldValue("");
    setQuery("");
    setSelectedField(searchFields?.[0]?.id ?? "");
    setSelectedFilters({});
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }

  return (
    <Card className={activeFilter ? "min-w-0 pt-0" : "min-w-0"} aria-busy={loading}>
      <CardHeader className={activeFilter ? "border-b bg-muted/20 py-4" : undefined}>
        <div className={`flex flex-wrap items-center ${activeFilter ? "gap-3" : "gap-2"}`}>
          {activeFilter && fieldFilters ? <>
            <Select
              disabled={loading}
              items={fieldFilters.map(({ id, label }) => ({ value: id, label }))}
              value={selectedFilterField}
              onValueChange={(value) => {
                if (typeof value !== "string") return;
                setSelectedFilterField(value);
                setFieldValue("");
                setPagination((current) => ({ ...current, pageIndex: 0 }));
              }}
            >
              <SelectTrigger aria-label="Filter by" className="w-full rounded-md bg-background px-3 data-[size=default]:h-9 sm:w-52">
                <ListFilter className="mr-1 size-4 text-muted-foreground" />
                <SelectValue className="font-medium" />
              </SelectTrigger>
              <SelectContent side="bottom" align="start" alignItemWithTrigger={false}>
                {fieldFilters.map((field) => <SelectItem key={field.id} value={field.id}>{field.label}</SelectItem>)}
              </SelectContent>
            </Select>
            {activeFilter.options ? <Select
              key={activeFilter.id}
              disabled={loading}
              items={[{ value: "", label: activeFilter.placeholder }, ...activeFilter.options]}
              value={fieldValue}
              onValueChange={(value) => {
                if (typeof value !== "string") return;
                setFieldValue(value);
                setPagination((current) => ({ ...current, pageIndex: 0 }));
              }}
            >
              <SelectTrigger aria-label={`Filter ${entityName} by ${activeFilter.label.toLowerCase()}`} className="w-full rounded-md bg-background px-3 data-[size=default]:h-9 sm:w-72">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="bottom" align="start" alignItemWithTrigger={false}>
                <SelectItem value="">{activeFilter.placeholder}</SelectItem>
                {activeFilter.options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
              </SelectContent>
            </Select> : <div className="relative w-full sm:w-72">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                key={activeFilter.id}
                type="search"
                disabled={loading}
                aria-label={`Search ${entityName} by ${activeFilter.label.toLowerCase()}`}
                placeholder={activeFilter.placeholder}
                value={fieldValue}
                onChange={(event) => {
                  setFieldValue(event.target.value);
                  setPagination((current) => ({ ...current, pageIndex: 0 }));
                }}
                className="h-9 w-full rounded-md bg-background pl-9"
              />
            </div>}
          </> : searchFields?.length ? <>
            <Select
              disabled={loading}
              items={searchFields.map(({ id, label }) => ({ value: id, label }))}
              value={activeField?.id}
              onValueChange={(value) => {
                if (typeof value !== "string") return;
                setSelectedField(value);
                setQuery("");
                setPagination((current) => ({ ...current, pageIndex: 0 }));
              }}
            >
              <SelectTrigger aria-label="Search field" className="w-full sm:w-44"><ListFilter className="size-4 text-muted-foreground" /><SelectValue /></SelectTrigger>
              <SelectContent alignItemWithTrigger={false} collisionAvoidance={{ side: "none", align: "shift" }}>
                {searchFields.map((field) => <SelectItem key={field.id} value={field.id}>{field.label}</SelectItem>)}
              </SelectContent>
            </Select>
            {activeField?.type === "text" ? <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                disabled={loading}
                aria-label={`Search by ${activeField.label}`}
                placeholder={`Search ${activeField.label.toLowerCase()}…`}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPagination((current) => ({ ...current, pageIndex: 0 }));
                }}
                className="pl-8"
              />
            </div> : activeField?.type === "select" ? <Select
              disabled={loading}
              items={[{ value: "all", label: `All ${activeField.label.toLowerCase()}` }, ...activeField.options]}
              value={query || "all"}
              onValueChange={(value) => {
                if (typeof value !== "string") return;
                setQuery(value === "all" ? "" : value);
                setPagination((current) => ({ ...current, pageIndex: 0 }));
              }}
            >
              <SelectTrigger aria-label={`${activeField.label} value`} className="w-full sm:w-52"><SelectValue /></SelectTrigger>
              <SelectContent alignItemWithTrigger={false} collisionAvoidance={{ side: "none", align: "shift" }}>
                <SelectItem value="all">All {activeField.label.toLowerCase()}</SelectItem>
                {activeField.options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
              </SelectContent>
            </Select> : null}
          </> : <><Input
            type="search"
            disabled={loading}
            aria-label={`Search ${entityName}`}
            placeholder={searchPlaceholder ?? `Search ${entityName}…`}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
            className="w-full sm:max-w-xs"
          />
          {filters?.map((filter) => {
            const items = [{ value: "all", label: filter.allLabel }, ...filter.options];
            return (
              <Select
                key={filter.id}
                disabled={loading}
                items={items}
                value={selectedFilters[filter.id] ?? "all"}
                onValueChange={(value) => {
                  if (typeof value !== "string") return;
                  setSelectedFilters((current) => ({ ...current, [filter.id]: value }));
                  setPagination((current) => ({ ...current, pageIndex: 0 }));
                }}
              >
                <SelectTrigger aria-label={filter.label} className={filter.triggerClassName ?? "w-36 sm:w-40"}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={filterDropdownBelow ? false : undefined} collisionAvoidance={filterDropdownBelow ? { side: "none", align: "shift" } : undefined}>
                  {items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                </SelectContent>
              </Select>
            );
          })}</>}
          {activeFilter ? <Button
            variant="outline"
            className="ml-auto h-9 rounded-md px-3 disabled:bg-muted/40 disabled:text-muted-foreground"
            disabled={loading || !hasFilters}
            onClick={resetFilters}
          >
            <X className="size-3.5" />Clear filters
          </Button> : searchFields?.length
            ? <Button variant="outline" size="sm" className="ml-auto text-muted-foreground" disabled={!hasFilters || loading} onClick={resetFilters}><X className="size-3.5" />Clear filters</Button>
            : hasFilters && <Button variant="ghost" className="ml-auto" onClick={resetFilters}>Clear filters</Button>}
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
          <TableBody className={loading && !error ? "animate-pulse motion-reduce:animate-none" : undefined}>
            {error && <TableRow>
              <TableCell colSpan={columns.length} className={data.length ? "px-4 py-3" : "h-24 px-4 py-4"}>
                <div role="alert" className="flex flex-col items-center justify-center gap-3 text-center text-xs text-muted-foreground">
                  <p className="max-w-md">{error}</p>
                  {onRetry && <Button type="button" variant="outline" size="sm" className="text-xs" disabled={loading} onClick={onRetry}>
                    {loading ? <Loader className="size-3" /> : <RefreshCw className="size-3" />}{loading ? "Retrying…" : "Try again"}
                  </Button>}
                </div>
              </TableCell>
            </TableRow>}
            {loading && !error ? Array.from({ length: 6 }, (_, index) => <RecordSkeletonRow key={`loading-${index}`} columns={table.getAllLeafColumns().map((column) => column.id)} index={index} product={entityName === "products"} />) : rows.length ? rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-3"><table.FlexRender cell={cell} /></TableCell>
                ))}
              </TableRow>
            )) : !error ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center">
                  <p className="text-muted-foreground">No {entityName} found.</p>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" role="status">
          {loading ? `Loading ${entityName}…` : error && !data.length ? "No records loaded" : <>Showing {filteredData.length ? pageIndex * pagination.pageSize + 1 : 0}–{Math.min((pageIndex + 1) * pagination.pageSize, filteredData.length)} of {filteredData.length} {entityName}</>}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <Select disabled={loading} items={pageSizes} value={pagination.pageSize} onValueChange={(value) => {
              if (typeof value === "number") setPagination({ pageIndex: 0, pageSize: value });
            }}>
              <SelectTrigger aria-label="Rows per page" className="w-20"><SelectValue /></SelectTrigger>
              <SelectContent>{pageSizes.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Pagination className="mx-0 w-auto" aria-label={`${entityName} pagination`}>
            <PaginationContent>
              <PaginationItem><Button variant="outline" size="sm" aria-label="Previous page" disabled={loading || !table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft /></Button></PaginationItem>
              <PaginationItem><span className="px-2 text-sm">Page {pageIndex + 1} of {Math.max(table.getPageCount(), 1)}</span></PaginationItem>
              <PaginationItem><Button variant="outline" size="sm" aria-label="Next page" disabled={loading || !table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight /></Button></PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardFooter>
    </Card>
  );
}
