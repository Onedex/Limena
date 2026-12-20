import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownUp, ExternalLink, Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Breadcrumb, type BreadcrumbItem } from '../ui/breadcrumb';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { EmptyState, LoadingState } from '../StateViews';

export interface SidebarNavItem {
  id: string;
  label: string;
  group?: string;
  to?: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export function DashboardSidebar({
  portalTitle,
  portalSubtitle,
  accent = 'navy',
  items,
  activeId,
  onSelect,
  footerContent,
  mobileOpen = false,
  onMobileClose,
}: {
  portalTitle: string;
  portalSubtitle: string;
  accent?: 'navy' | 'pustaka' | 'karya';
  items: SidebarNavItem[];
  activeId: string;
  onSelect?: (id: string) => void;
  footerContent?: React.ReactNode;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}) {
  const activeBarClass =
    accent === 'pustaka'
      ? 'bg-[#1D4ED8] text-white'
      : accent === 'karya'
        ? 'bg-[#0D8A6A] text-white'
        : 'bg-[#132A3E] text-white';

  const hasGroups = items.some((it) => Boolean(it.group));

  const sidebarBody = (
    <div className="flex h-full max-h-screen sticky top-0 flex-col justify-between bg-white border-r border-slate-200 w-64">
      <div className="flex-1 flex flex-col min-h-0">
        <div className="px-5 py-4 border-b border-slate-200 shrink-0">
          <Link
            to="/"
            className="font-display text-xl font-semibold tracking-tight text-[#132A3E] block"
          >
            LIMENA
          </Link>
          <p className="mt-0.5 text-xs font-semibold text-[#132A3E]">
            {portalTitle}
          </p>
          <p className="text-[11px] text-slate-500">{portalSubtitle}</p>
        </div>

        <nav aria-label={portalTitle} className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map((item, idx) => {
            const isActive = item.id === activeId;
            const prevGroup = idx > 0 ? items[idx - 1]?.group : undefined;
            const showGroupHeader = Boolean(item.group && item.group !== prevGroup);
            const classes = cn(
              'w-full flex items-center justify-between gap-2.5 rounded-md px-3 text-sm font-medium transition-colors text-left',
              hasGroups ? 'py-2 min-h-[36px] text-[13px]' : 'py-2.5 min-h-[42px]',
              isActive
                ? activeBarClass
                : 'text-slate-700 hover:bg-slate-100 hover:text-[#132A3E]',
            );

            const inner = item.to && !onSelect ? (
              <Link
                to={item.to}
                onClick={onMobileClose}
                className={classes}
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="font-mono text-xs tabular-nums opacity-80">
                    {item.badge}
                  </span>
                )}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSelect?.(item.id);
                  onMobileClose?.();
                }}
                className={cn(classes, 'cursor-pointer')}
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="font-mono text-xs tabular-nums opacity-80">
                    {item.badge}
                  </span>
                )}
              </button>
            );

            return (
              <React.Fragment key={item.id}>
                {showGroupHeader && (
                  <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {item.group}
                  </p>
                )}
                {inner}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 space-y-3 text-xs">
        {footerContent}
        <Link
          to="/"
          className="flex items-center justify-between text-slate-600 hover:text-[#132A3E] py-1"
        >
          <span>Kembali ke Website Publik</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarBody}</aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#132A3E]/40"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">
            {sidebarBody}
            <button
              type="button"
              aria-label="Tutup menu sidebar"
              onClick={onMobileClose}
              className="m-3 h-10 w-10 rounded-md bg-white text-[#132A3E] flex items-center justify-center shadow cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function DashboardHeader({
  breadcrumbs,
  title,
  subtitle,
  actions,
  onOpenSidebar,
  className,
}: {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  onOpenSidebar?: () => void;
  className?: string;
}) {
  return (
    <header
      className={cn(
        'border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4',
        className,
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          {onOpenSidebar && (
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label="Buka navigasi portal"
              className="lg:hidden mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 text-[#132A3E] hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <div className="space-y-1 min-w-0">
            <Breadcrumb items={breadcrumbs} />
            <h1 className="font-display text-2xl font-medium text-[#132A3E] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-slate-600 line-clamp-1">{subtitle}</p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  rowKey,
  loading = false,
  emptyTitle = 'Belum ada data tercatat',
  emptyDescription = 'Data akan tampil di tabel ini setelah entri baru ditambahkan.',
  className,
}: {
  data: T[];
  columns: Array<DataTableColumn<T>>;
  rowKey: (row: T) => string | number;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return data;
    const getVal = col.sortValue;
    return [...data].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      const cmp =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av).localeCompare(String(bv), 'id');
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, columns, sortKey, sortDir]);

  if (loading) {
    return <LoadingState label="Memuat tabel data..." rows={4} />;
  }

  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-slate-200 bg-white overflow-hidden',
        className,
      )}
    >
      {/* Desktop & Tablet Table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={col.align === 'right' ? 'text-right' : 'text-left'}
                >
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (sortKey === col.key) {
                          setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                        } else {
                          setSortKey(col.key);
                          setSortDir('asc');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-[#132A3E] cursor-pointer"
                    >
                      <span>{col.header}</span>
                      <ArrowDownUp className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    col.header
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map((row) => (
              <TableRow key={rowKey(row)}>
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    className={
                      col.align === 'right'
                        ? 'text-right tabular-nums'
                        : 'text-left'
                    }
                  >
                    {col.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Stacked Card Rows (< 768px) */}
      <div className="md:hidden divide-y divide-slate-200">
        {sortedData.map((row) => (
          <div key={rowKey(row)} className="p-4 space-y-2.5">
            {columns.map((col) => (
              <div
                key={col.key}
                className="flex items-start justify-between gap-3 text-sm"
              >
                <span className="text-xs font-medium text-slate-500 shrink-0">
                  {col.header}
                </span>
                <div className="text-right text-[#132A3E] tabular-nums">
                  {col.render(row)}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
