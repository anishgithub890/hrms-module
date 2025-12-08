'use client';

import { useState } from 'react';
import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { DebouncedInput } from '@/components/ui/debounced-input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationFirst,
  PaginationLast,
} from '@/components/ui/pagination';

interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onView?: (row: T) => void;
  customActions?: (row: T) => React.ReactNode;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearch?: (value: string) => void;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
  };
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  loading = false,
  onEdit,
  onDelete,
  onView,
  customActions,
  searchPlaceholder = 'Search...',
  searchValue = '',
  onSearch,
  pagination,
}: DataTableProps<T>) {
  const [pageInput, setPageInput] = useState(pagination?.page.toString() || '1');

  // Sync page input when pagination page changes
  React.useEffect(() => {
    if (pagination) {
      setPageInput(pagination.page.toString());
    }
  }, [pagination?.page]);

  return (
    <div className="space-y-4">
      {onSearch && (
        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground z-10" />
            <DebouncedInput
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={onSearch}
              debounceMs={500}
              className="pl-8"
            />
          </div>
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key}>{column.header}</TableHead>
              ))}
              {(onEdit || onDelete || onView || customActions) && <TableHead className="w-[100px]">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="text-center py-8">
                  Loading...
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">
                  No data available
                </TableCell>
              </TableRow>
            ) : (
              data.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((column) => (
                    <TableCell key={column.key}>
                      {column.render ? column.render(row) : (row as any)[column.key]}
                    </TableCell>
                  ))}
                  {(onEdit || onDelete || onView || customActions) && (
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {customActions && customActions(row)}
                        {(onEdit || onDelete || onView) && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {onView && (
                                <DropdownMenuItem onClick={() => onView(row)}>View</DropdownMenuItem>
                              )}
                              {onEdit && (
                                <DropdownMenuItem onClick={() => onEdit(row)}>Edit</DropdownMenuItem>
                              )}
                              {onDelete && (
                                <DropdownMenuItem
                                  onClick={() => onDelete(row)}
                                  className="text-destructive"
                                >
                                  Delete
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <div className="flex flex-col gap-4">
          {/* Top row: Rows per page and showing count */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Left: Rows per page selector */}
            {pagination.onLimitChange && (
              <div className="flex items-center gap-2">
                <Label htmlFor="page-size" className="text-sm font-medium whitespace-nowrap">
                  Rows per page
                </Label>
                <Select
                  value={pagination.limit.toString()}
                  onValueChange={(value) => {
                    pagination.onLimitChange?.(parseInt(value, 10));
                    pagination.onPageChange(1); // Reset to first page when limit changes
                  }}
                >
                  <SelectTrigger id="page-size" className="w-[80px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            {/* Right: Showing count */}
            <div className="text-sm text-muted-foreground whitespace-nowrap">
              Showing <span className="font-semibold text-foreground">{((pagination.page - 1) * pagination.limit) + 1}</span> to{' '}
              <span className="font-semibold text-foreground">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
              <span className="font-semibold text-foreground">{pagination.total}</span> {pagination.total === 1 ? 'result' : 'results'}
            </div>
          </div>
          {/* Bottom row: Pagination controls */}
          <div className="flex items-center justify-center sm:justify-end overflow-x-auto">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationFirst
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (pagination.page > 1) {
                        pagination.onPageChange(1);
                      }
                    }}
                    className={
                      pagination.page === 1
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (pagination.page > 1) {
                        pagination.onPageChange(pagination.page - 1);
                      }
                    }}
                    className={
                      pagination.page === 1
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
              {(() => {
                const pages: (number | 'ellipsis')[] = [];
                const current = pagination.page;
                const total = pagination.totalPages;

                // Determine which pages to show
                if (total <= 7) {
                  // Show all pages if 7 or fewer
                  for (let i = 1; i <= total; i++) {
                    pages.push(i);
                  }
                } else {
                  // Always show first page
                  pages.push(1);

                  // Show pages with ellipsis
                  if (current <= 4) {
                    // Near the start: 1, 2, 3, 4, 5, ..., last
                    for (let i = 2; i <= 5; i++) {
                      pages.push(i);
                    }
                    pages.push('ellipsis');
                    pages.push(total);
                  } else if (current >= total - 3) {
                    // Near the end: 1, ..., last-4, last-3, last-2, last-1, last
                    pages.push('ellipsis');
                    for (let i = total - 4; i <= total; i++) {
                      pages.push(i);
                    }
                  } else {
                    // In the middle: 1, ..., current-1, current, current+1, ..., last
                    pages.push('ellipsis');
                    for (let i = current - 1; i <= current + 1; i++) {
                      pages.push(i);
                    }
                    pages.push('ellipsis');
                    pages.push(total);
                  }
                }

                return pages.map((page, index) => {
                  if (page === 'ellipsis') {
                    return (
                      <PaginationItem key={`ellipsis-${index}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }

                  return (
                    <PaginationItem key={`page-${index}-${page}`}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          pagination.onPageChange(page);
                        }}
                        isActive={page === pagination.page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                });
              })()}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (pagination.page < pagination.totalPages) {
                        pagination.onPageChange(pagination.page + 1);
                      }
                    }}
                    className={
                      pagination.page === pagination.totalPages
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLast
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (pagination.page < pagination.totalPages) {
                        pagination.onPageChange(pagination.totalPages);
                      }
                    }}
                    className={
                      pagination.page === pagination.totalPages
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      )}
    </div>
  );
}

