import * as React from "react"
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type CellData,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type TableOptions,
} from "@tanstack/react-table"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  SearchIcon,
  SearchXIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState } from "@/components/blocks/dashboard/empty-state"

export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  columnVisibilityFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns,
  sortFns,
})

export type DataTableFeatures = typeof dataTableFeatures

export type DataTableColumnDef<
  TData extends RowData,
  TValue extends CellData = CellData,
> = ColumnDef<DataTableFeatures, TData, TValue>

export interface DataTableFilterOption {
  label: string
  value: string
}

export interface DataTableColumnHeaderProps<
  TData extends RowData,
  TValue = unknown,
> {
  column: Column<DataTableFeatures, TData, TValue>
  title: string
  className?: string
}

export function DataTableColumnHeader<
  TData extends RowData,
  TValue = unknown,
>({ column, title, className }: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return <span className={className}>{title}</span>
  }

  const sorted = column.getIsSorted()

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => column.toggleSorting(sorted === "asc")}
      className={cn("-ml-2 h-7 px-2 text-xs font-medium uppercase", className)}
    >
      <span>{title}</span>
      {sorted === "asc" ? (
        <ArrowUpIcon data-icon="inline-end" />
      ) : sorted === "desc" ? (
        <ArrowDownIcon data-icon="inline-end" />
      ) : (
        <ArrowUpDownIcon data-icon="inline-end" className="opacity-50" />
      )}
    </Button>
  )
}

export interface DataTableProps<TData extends RowData> {
  columns: TableOptions<DataTableFeatures, TData>["columns"]
  data: TData[]
  searchKey?: string
  searchPlaceholder?: string
  filterColumn?: string
  filterLabel?: string
  filterOptions?: DataTableFilterOption[]
  enableRowSelection?: boolean
  enableColumnVisibility?: boolean
  defaultPageSize?: number
  pageSizeOptions?: number[]
  isLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  toolbarActions?: React.ReactNode
  bulkActions?: (selectedRows: TData[], clearSelection: () => void) => React.ReactNode
  getRowId?: (row: TData, index: number) => string
  mobileView?: "auto" | "cards" | "table"
  mobileBreakpointPx?: number
  renderMobileCard?: (
    row: TData,
    meta: {
      isSelected: boolean
      toggleSelected: (checked: boolean) => void
    }
  ) => React.ReactNode
  onRowClick?: (row: TData) => void
  className?: string
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Buscar registros…",
  filterColumn,
  filterLabel = "Estado",
  filterOptions = [],
  enableRowSelection = false,
  enableColumnVisibility = true,
  defaultPageSize = 8,
  pageSizeOptions = [5, 8, 15, 25],
  isLoading = false,
  emptyTitle = "Sin coincidencias",
  emptyDescription = "Ajusta la búsqueda o limpia los filtros activos.",
  toolbarActions,
  bulkActions,
  getRowId,
  mobileView = "auto",
  mobileBreakpointPx = 768,
  renderMobileCard,
  onRowClick,
  className,
}: DataTableProps<TData>) {
  const isDesktop = useIsDesktop(mobileBreakpointPx, true)
  const showMobileCards =
    mobileView === "cards" || (mobileView === "auto" && !isDesktop)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = React.useState<string>("")
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: defaultPageSize,
  })

  const tableColumns = React.useMemo<
    TableOptions<DataTableFeatures, TData>["columns"]
  >(() => {
    if (!enableRowSelection) return columns

    const selectionColumn: DataTableColumnDef<TData> = {
      id: "select",
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        <Checkbox
          aria-label="Seleccionar todas las filas de la página"
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={
            !table.getIsAllPageRowsSelected() &&
            table.getIsSomePageRowsSelected()
          }
          onCheckedChange={(checked) =>
            table.toggleAllPageRowsSelected(Boolean(checked))
          }
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label="Seleccionar fila"
          checked={row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(Boolean(checked))}
        />
      ),
    }

    return [selectionColumn, ...columns]
  }, [columns, enableRowSelection])

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns: tableColumns,
    getRowId,
    enableRowSelection,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      rowSelection,
      pagination,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
  })

  const searchValue = searchKey
    ? String(table.getColumn(searchKey)?.getFilterValue() ?? "")
    : globalFilter

  const handleSearchChange = (value: string) => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    if (searchKey) {
      table.getColumn(searchKey)?.setFilterValue(value || undefined)
    } else {
      setGlobalFilter(value)
    }
  }

  const activeFilterValue = filterColumn
    ? String(table.getColumn(filterColumn)?.getFilterValue() ?? "__all__")
    : "__all__"

  const handleFacetChange = (value: string | null) => {
    if (!filterColumn) return
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    table
      .getColumn(filterColumn)
      ?.setFilterValue(!value || value === "__all__" ? undefined : value)
  }

  const hasActiveFilters = Boolean(searchValue) || columnFilters.length > 0

  const handleResetFilters = () => {
    setGlobalFilter("")
    setColumnFilters([])
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const selectItems = React.useMemo(
    () => [
      { label: `Todos · ${filterLabel}`, value: "__all__" },
      ...filterOptions,
    ],
    [filterLabel, filterOptions]
  )

  const pageSizeItems = React.useMemo(
    () =>
      pageSizeOptions.map((size) => ({
        label: `${size} filas`,
        value: String(size),
      })),
    [pageSizeOptions]
  )

  const selectedRows = table
    .getSelectedRowModel()
    .rows.map((row) => row.original)
  const visibleColumns = table
    .getAllColumns()
    .filter((column) => column.getCanHide())
  const pageRows = table.getRowModel().rows
  const filteredTotal = table.getFilteredRowModel().rows.length
  const pageCount = Math.max(1, table.getPageCount())

  return (
    <div data-slot="data-table" className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="w-full sm:max-w-xs">
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={searchValue}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
              />
              {searchValue ? (
                <InputGroupAddon align="inline-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleSearchChange("")}
                    aria-label="Limpiar búsqueda"
                    className="size-6"
                  >
                    <XIcon />
                  </Button>
                </InputGroupAddon>
              ) : null}
            </InputGroup>
          </div>

          {filterColumn && filterOptions.length > 0 ? (
            <div className="w-full sm:w-44">
              <Select
                items={selectItems}
                value={activeFilterValue}
                onValueChange={handleFacetChange}
              >
                <SelectTrigger aria-label={`Filter by ${filterLabel}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {selectItems.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
            >
              <XIcon data-icon="inline-start" />
              Reset
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {toolbarActions}

          {enableColumnVisibility && visibleColumns.length > 0 ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="sm">
                    <SlidersHorizontalIcon data-icon="inline-start" />
                    Columnas
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {visibleColumns.map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={column.getIsVisible()}
                      onCheckedChange={(checked) =>
                        column.toggleVisibility(Boolean(checked))
                      }
                      className="capitalize"
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>

      {enableRowSelection && selectedRows.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-[length:var(--border-width)] border-border bg-accent/50 px-3 py-2 text-sm">
          <span className="font-medium">
            {selectedRows.length}{" "}
            {selectedRows.length === 1 ? "fila seleccionada" : "filas seleccionadas"}
          </span>
          <div className="flex items-center gap-2">
            {bulkActions?.(selectedRows, () => table.resetRowSelection())}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => table.resetRowSelection()}
            >
              Quitar
            </Button>
          </div>
        </div>
      ) : null}

      {showMobileCards ? (
        <div data-slot="data-table-cards" className="flex flex-col gap-3">
          {isLoading ? (
            Array.from({ length: Math.min(pagination.pageSize, 4) }).map(
              (_, rowIdx) => (
                <div
                  key={`card-skeleton-${rowIdx}`}
                  className="flex flex-col gap-2.5 rounded-xl border-[length:var(--border-width)] border-border bg-card p-4 shadow-xs"
                >
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
              )
            )
          ) : pageRows.length > 0 ? (
            pageRows.map((row) => {
              const isSelected = enableRowSelection && row.getIsSelected()
              const dataCells = row
                .getVisibleCells()
                .filter((cell) => cell.column.id !== "select")

              const cardInteractiveProps = onRowClick
                ? {
                    role: "button" as const,
                    tabIndex: 0,
                    onClick: () => onRowClick(row.original),
                    onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
                      if (event.target !== event.currentTarget) return
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        onRowClick(row.original)
                      }
                    },
                  }
                : {}

              if (renderMobileCard) {
                return (
                  <div
                    key={row.id}
                    data-state={isSelected ? "selected" : undefined}
                    {...cardInteractiveProps}
                    className={cn(
                      "rounded-xl border-[length:var(--border-width)] border-border bg-card p-4 shadow-xs transition-colors",
                      isSelected && "border-primary bg-accent/35",
                      onRowClick &&
                        "cursor-pointer hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
                    )}
                  >
                    {renderMobileCard(row.original, {
                      isSelected,
                      toggleSelected: (checked) => row.toggleSelected(checked),
                    })}
                  </div>
                )
              }

              const [primaryCell, ...detailCells] = dataCells
              return (
                <div
                  key={row.id}
                  data-state={isSelected ? "selected" : undefined}
                  {...cardInteractiveProps}
                  className={cn(
                    "flex flex-col gap-3 rounded-xl border-[length:var(--border-width)] border-border bg-card p-4 shadow-xs transition-colors",
                    isSelected && "border-primary bg-accent/35",
                    onRowClick &&
                      "cursor-pointer hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
                  )}
                >
                  <div className="flex items-start justify-between gap-3 border-b-[length:var(--border-width)] border-border/70 pb-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {enableRowSelection ? (
                        <div
                          onClick={(event) => event.stopPropagation()}
                          className="pt-0.5"
                        >
                          <Checkbox
                            aria-label="Seleccionar fila"
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              row.toggleSelected(Boolean(checked))
                            }
                          />
                        </div>
                      ) : null}
                      {primaryCell ? (
                        <div className="min-w-0 font-medium text-foreground">
                          <table.FlexRender cell={primaryCell} />
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {detailCells.length > 0 ? (
                    <dl className="grid grid-cols-1 gap-2 text-sm">
                      {detailCells.map((cell) => {
                        const rawHeader = cell.column.columnDef.header
                        const label =
                          typeof rawHeader === "string"
                            ? rawHeader
                            : cell.column.id
                        return (
                          <div
                            key={cell.id}
                            className="flex items-center justify-between gap-3"
                          >
                            <dt className="shrink-0 text-xs font-medium text-muted-foreground capitalize">
                              {label}
                            </dt>
                            <dd className="min-w-0 truncate text-right text-foreground">
                              <table.FlexRender cell={cell} />
                            </dd>
                          </div>
                        )
                      })}
                    </dl>
                  ) : null}
                </div>
              )
            })
          ) : (
            <div className="rounded-xl border-[length:var(--border-width)] border-border bg-card p-4 shadow-xs">
              <EmptyState
                bordered={false}
                icon={SearchXIcon}
                title={emptyTitle}
                description={emptyDescription}
                primaryAction={
                  hasActiveFilters
                    ? {
                        label: "Limpiar filtros",
                        onClick: handleResetFilters,
                      }
                    : undefined
                }
              />
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border-[length:var(--border-width)] border-border bg-card shadow-xs">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: Math.min(pagination.pageSize, 6) }).map(
                  (_, rowIdx) => (
                    <TableRow key={`skeleton-${rowIdx}`}>
                      {tableColumns.map((_, colIdx) => (
                        <TableCell key={`skeleton-${rowIdx}-${colIdx}`}>
                          <Skeleton className="h-4 w-full max-w-36" />
                        </TableCell>
                      ))}
                    </TableRow>
                  )
                )
              ) : pageRows.length > 0 ? (
                pageRows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={
                      enableRowSelection && row.getIsSelected()
                        ? "selected"
                        : undefined
                    }
                    onClick={
                      onRowClick ? () => onRowClick(row.original) : undefined
                    }
                    className={onRowClick ? "cursor-pointer" : undefined}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={tableColumns.length} className="p-4">
                    <EmptyState
                      bordered={false}
                      icon={SearchXIcon}
                      title={emptyTitle}
                      description={emptyDescription}
                      primaryAction={
                        hasActiveFilters
                          ? {
                              label: "Limpiar filtros",
                              onClick: handleResetFilters,
                            }
                          : undefined
                      }
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="tabular-nums">
          {filteredTotal === 0
            ? "0 resultados"
            : `Mostrando ${pagination.pageIndex * pagination.pageSize + 1}–${Math.min(
                (pagination.pageIndex + 1) * pagination.pageSize,
                filteredTotal
              )} de ${filteredTotal} resultados`}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-28">
            <Select
              items={pageSizeItems}
              value={String(pagination.pageSize)}
              onValueChange={(value) => {
                if (!value) return
                table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger
                aria-label="Filas por página"
                className="h-[var(--control-height-sm)]"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {pageSizeItems.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <span className="text-xs font-medium text-foreground tabular-nums">
            Página {pagination.pageIndex + 1} de {pageCount}
          </span>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => table.firstPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Primera página"
            >
              <ChevronsLeftIcon />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Página anterior"
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Página siguiente"
            >
              <ChevronRightIcon />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => table.lastPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Última página"
            >
              <ChevronsRightIcon />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
