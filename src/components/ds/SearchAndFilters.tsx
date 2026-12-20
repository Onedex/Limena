import React from 'react';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { SelectInput } from '../ui/primitives';
import { getPaginationRange } from './dsUtils';

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Cari judul buku, penulis, atau kode dokumen...',
  ariaLabel = 'Pencarian',
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className={cn('relative flex items-center w-full', className)}
    >
      <Search
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-md border border-slate-300 bg-white pl-10 pr-9 text-sm text-[#132A3E] placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
      />
      {value && (
        <button
          type="button"
          aria-label="Hapus kata kunci pencarian"
          onClick={() => onChange('')}
          className="absolute right-2.5 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#132A3E] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </form>
  );
}

export interface FilterTabOption {
  value: string;
  label: string;
}

export function FilterPanel({
  tabs,
  activeTab,
  onTabChange,
  selectLabel,
  selectValue,
  selectOptions,
  onSelectChange,
  onReset,
  className,
}: {
  tabs?: FilterTabOption[];
  activeTab?: string;
  onTabChange?: (value: string) => void;
  selectLabel?: string;
  selectValue?: string;
  selectOptions?: FilterTabOption[];
  onSelectChange?: (value: string) => void;
  onReset?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3.5',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filter
        </span>
        {tabs &&
          tabs.map((tab) => {
            const isActive = tab.value === activeTab;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onTabChange?.(tab.value)}
                className={cn(
                  'whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'bg-[#132A3E] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80',
                )}
              >
                {tab.label}
              </button>
            );
          })}
      </div>

      <div className="flex items-center gap-2.5">
        {selectOptions && onSelectChange && (
          <SelectInput
            aria-label={selectLabel || 'Pilih kategori'}
            value={selectValue}
            onChange={(e) => onSelectChange(e.target.value)}
            className="h-9 text-xs min-w-[170px]"
          >
            {selectOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </SelectInput>
        )}
        {onReset && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            Atur Ulang
          </Button>
        )}
      </div>
    </div>
  );
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  className,
}: {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  const safeTotal = Math.max(1, totalPages);
  const items = getPaginationRange(currentPage, safeTotal);

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200',
        className,
      )}
    >
      <p className="text-xs text-slate-500 tabular-nums">
        Halaman <strong className="text-[#132A3E]">{currentPage}</strong> dari{' '}
        <strong className="text-[#132A3E]">{safeTotal}</strong>
        {totalItems !== undefined ? ` · ${totalItems} entri` : ''}
      </p>

      <nav aria-label="Navigasi halaman" className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </Button>

        {items.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`el-${idx}`}
              className="px-2 text-xs text-slate-400 select-none"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              aria-current={entry === currentPage ? 'page' : undefined}
              onClick={() => onPageChange(entry)}
              className={cn(
                'h-9 min-w-[36px] px-2.5 rounded-md text-xs font-medium tabular-nums transition-colors cursor-pointer',
                entry === currentPage
                  ? 'bg-[#132A3E] text-white'
                  : 'border border-slate-200 bg-white text-[#132A3E] hover:bg-slate-50',
              )}
            >
              {entry}
            </button>
          ),
        )}

        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= safeTotal}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Halaman berikutnya"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </nav>
    </div>
  );
}
