import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input, SelectInput } from '../components/ui/primitives';
import { BookCover } from '../components/BookCover';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { formatIdr } from '../lib/domain';
import { CANONICAL_CATEGORY_NAMES } from '../lib/catalogConstants';
import { useCart } from '../components/CartContext';
import { SeoHead } from '../components/SeoHead';
import { Pagination, SearchBar } from '../components/ds/SearchAndFilters';

interface BookItem {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  imprint: string;
  authorName: string;
  authorSlug?: string;
  category: string;
  isbn: string | null;
  priceIdr: number;
  stock: number;
  pages: number;
  dimensions?: string | null;
  publishYear: number;
  coverUrl: string | null;
  synopsis: string;
  salesCount?: number;
  formats?: Array<{
    formatType: string;
    priceIdr: number;
    dimensions: string | null;
    isAvailable: boolean;
  }>;
}

interface BooksCatalogResponse {
  books: BookItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  filtersMeta: {
    categories: string[];
    years: number[];
    formats: string[];
  };
}

export function BookstorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [imprint, setImprint] = useState<string>(
    searchParams.get('imprint') || 'ALL',
  );
  const [category, setCategory] = useState<string>(
    searchParams.get('category') || 'ALL',
  );
  const [formatFilter, setFormatFilter] = useState<string>(
    searchParams.get('format') || 'ALL',
  );
  const [yearFilter, setYearFilter] = useState<string>(
    searchParams.get('year') || 'ALL',
  );
  const [priceRange, setPriceRange] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>(
    searchParams.get('sort') || 'newest',
  );
  const [queryText, setQueryText] = useState<string>(
    searchParams.get('q') || '',
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState<number>(1);

  const { addItem, totalCount, setIsOpen } = useCart();

  const { minPrice, maxPrice } = useMemo(() => {
    if (priceRange === 'UNDER_130') return { minPrice: undefined, maxPrice: 130000 };
    if (priceRange === '130_150') return { minPrice: 130000, maxPrice: 150000 };
    if (priceRange === 'ABOVE_150') return { minPrice: 150000, maxPrice: undefined };
    return { minPrice: undefined, maxPrice: undefined };
  }, [priceRange]);

  const { data, isLoading, isError, error, refetch } =
    useQuery<BooksCatalogResponse>({
      queryKey: [
        'bookstore-books',
        imprint,
        category,
        formatFilter,
        yearFilter,
        minPrice,
        maxPrice,
        sortBy,
        queryText,
        page,
      ],
      queryFn: async () => {
        const params = new URLSearchParams();
        if (imprint !== 'ALL') params.set('imprint', imprint);
        if (category !== 'ALL') params.set('category', category);
        if (formatFilter !== 'ALL') params.set('format', formatFilter);
        if (yearFilter !== 'ALL') params.set('year', yearFilter);
        if (minPrice !== undefined) params.set('minPrice', String(minPrice));
        if (maxPrice !== undefined) params.set('maxPrice', String(maxPrice));
        if (sortBy) params.set('sort', sortBy);
        if (queryText.trim()) params.set('q', queryText.trim());
        params.set('page', String(page));
        params.set('limit', '6');

        const res = await fetch(`/api/books?${params.toString()}`);
        if (!res.ok) throw new Error('Gagal memuat katalog toko buku.');
        return res.json();
      },
    });

  const categories = useMemo(
    () => [
      'ALL',
      ...(data?.filtersMeta?.categories?.length
        ? data.filtersMeta.categories
        : CANONICAL_CATEGORY_NAMES),
    ],
    [data],
  );

  const years = useMemo(
    () => data?.filtersMeta?.years ?? [2026, 2025, 2024],
    [data],
  );

  const formats = useMemo(
    () =>
      data?.filtersMeta?.formats?.length
        ? data.filtersMeta.formats
        : ['PAPERBACK', 'HARDCOVER', 'EPUB'],
    [data],
  );

  const updateUrlParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'ALL') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
    setPage(1);
  };

  const resetAllFilters = () => {
    setImprint('ALL');
    setCategory('ALL');
    setFormatFilter('ALL');
    setYearFilter('ALL');
    setPriceRange('ALL');
    setSortBy('newest');
    setQueryText('');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <SeoHead
        title="Katalog Buku LIMENA — Limena Pustaka & Limena Karya"
        description="Jelajahi katalog resmi buku terbitan PT Lintas Menara Nalar berdasarkan kategori, imprint, format cetak/digital, harga, tahun terbit, atau ISBN."
        canonicalPath="/buku"
      />

      {/* Storefront Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">
            Toko Buku Resmi PT Lintas Menara Nalar
          </p>
          <h1 className="font-display text-4xl font-medium text-[#132A3E]">
            Katalog Buku LIMENA
          </h1>
          <p className="font-editorial text-base text-slate-600">
            Cari buku berdasarkan judul, penulis, atau nomor ISBN dalam delapan
            kategori terkurasi Limena Pustaka dan Limena Karya.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" asChild>
            <Link to="/keranjang">Halaman Keranjang</Link>
          </Button>
          <Button
            variant="pustaka"
            onClick={() => setIsOpen(true)}
            aria-label="Buka keranjang belanja"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums">Keranjang ({totalCount})</span>
          </Button>
        </div>
      </div>

      {/* Search + Imprint Tabs + Grid/List Switch */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter imprint buku"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start"
          >
            {[
              { id: 'ALL', label: 'Semua Imprint' },
              { id: 'PUSTAKA', label: 'Limena Pustaka' },
              { id: 'KARYA', label: 'Limena Karya' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={imprint === tab.id}
                onClick={() => {
                  setImprint(tab.id);
                  updateUrlParam('imprint', tab.id);
                }}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  imprint === tab.id
                    ? 'bg-white text-[#132A3E] shadow-sm'
                    : 'text-slate-600 hover:text-[#132A3E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 lg:max-w-xl justify-end">
            <SearchBar
              value={queryText}
              onChange={(val) => {
                setQueryText(val);
                setPage(1);
              }}
              placeholder="Cari judul, nama penulis, atau ISBN..."
              ariaLabel="Cari judul, penulis, atau ISBN"
            />
            <div className="inline-flex items-center rounded-md border border-slate-300 bg-white p-1 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Tampilan grid"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#132A3E] text-white'
                    : 'text-slate-600 hover:text-[#132A3E]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="Tampilan daftar"
                aria-pressed={viewMode === 'list'}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#132A3E] text-white'
                    : 'text-slate-600 hover:text-[#132A3E]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>
          </div>
        </div>

        {/* Multi-Filter Bar: Kategori, Format, Harga, Tahun Terbit, Urutkan */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="space-y-1">
            <label
              htmlFor="filter-category"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1"
            >
              <SlidersHorizontal className="h-3 w-3" />
              Kategori
            </label>
            <SelectInput
              id="filter-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                updateUrlParam('category', e.target.value);
              }}
              className="h-9 text-xs"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'Semua 8 Kategori' : cat}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="filter-format"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Format Buku
            </label>
            <SelectInput
              id="filter-format"
              value={formatFilter}
              onChange={(e) => {
                setFormatFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 text-xs"
            >
              <option value="ALL">Semua Format</option>
              {formats.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt === 'PAPERBACK'
                    ? 'Softcover / Paperback'
                    : fmt === 'HARDCOVER'
                      ? 'Hardcover Koleksi'
                      : fmt}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="filter-price"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Rentang Harga
            </label>
            <SelectInput
              id="filter-price"
              value={priceRange}
              onChange={(e) => {
                setPriceRange(e.target.value);
                setPage(1);
              }}
              className="h-9 text-xs"
            >
              <option value="ALL">Semua Harga</option>
              <option value="UNDER_130">Di bawah Rp 130.000</option>
              <option value="130_150">Rp 130.000 – Rp 150.000</option>
              <option value="ABOVE_150">Di atas Rp 150.000</option>
            </SelectInput>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="filter-year"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Tahun Terbit
            </label>
            <SelectInput
              id="filter-year"
              value={yearFilter}
              onChange={(e) => {
                setYearFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 text-xs"
            >
              <option value="ALL">Semua Tahun</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="sort-books"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Urutkan
            </label>
            <SelectInput
              id="sort-books"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="h-9 text-xs"
            >
              <option value="newest">Terbaru</option>
              <option value="popular">Populer</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </SelectInput>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9"
            onClick={resetAllFilters}
          >
            Reset Filter
          </Button>
        </div>
      </div>

      {/* Results */}
      {isLoading && <LoadingState label="Memuat katalog buku..." rows={4} />}
      {isError && (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Gagal memuat katalog.'
          }
          onRetry={() => refetch()}
        />
      )}

      {data && data.books.length === 0 && (
        <EmptyState
          title="Buku tidak ditemukan"
          description="Tidak ada terbitan yang cocok dengan kata kunci, ISBN, atau kombinasi filter saat ini."
          actionLabel="Reset Semua Filter"
          onAction={resetAllFilters}
        />
      )}

      {data && data.books.length > 0 && (
        <div className="space-y-8">
          <p className="text-xs text-slate-500 tabular-nums">
            Menampilkan <strong className="text-[#132A3E]">{data.books.length}</strong> dari{' '}
            <strong className="text-[#132A3E]">{data.total}</strong> judul buku
          </p>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {data.books.map((book) => (
                <article
                  key={book.id}
                  className="group rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md"
                >
                  <Link to={`/buku/${book.slug}`} className="block">
                    <BookCover
                      coverUrl={book.coverUrl}
                      title={book.title}
                      authorName={book.authorName}
                      imprint={book.imprint}
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span
                          className={
                            book.imprint === 'KARYA'
                              ? 'font-semibold text-[#0D8A6A]'
                              : 'font-semibold text-[#1D4ED8]'
                          }
                        >
                          {book.imprint === 'KARYA'
                            ? 'Limena Karya'
                            : 'Limena Pustaka'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{book.category}</span>
                      </div>
                      <Link
                        to={`/buku/${book.slug}`}
                        className="block font-display text-2xl font-medium text-[#132A3E] hover:text-[#1D4ED8] leading-snug"
                      >
                        {book.title}
                      </Link>
                      {book.subtitle && (
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {book.subtitle}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-1 text-xs text-slate-600">
                        <Link
                          to={`/penulis/${book.authorSlug || ''}`}
                          className="hover:text-[#1D4ED8] font-medium"
                        >
                          {book.authorName}
                        </Link>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {book.publishYear}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-[#132A3E] tabular-nums">
                          {formatIdr(book.priceIdr)}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          Stok {book.stock} eks
                        </p>
                      </div>
                      <Button
                        variant={book.imprint === 'KARYA' ? 'karya' : 'pustaka'}
                        size="sm"
                        disabled={book.stock <= 0}
                        onClick={() =>
                          addItem({
                            bookId: book.id,
                            slug: book.slug,
                            title: book.title,
                            authorName: book.authorName,
                            imprint: book.imprint,
                            priceIdr: book.priceIdr,
                            coverUrl: book.coverUrl,
                            maxStock: book.stock,
                          })
                        }
                      >
                        {book.stock > 0 ? 'Tambah' : 'Habis'}
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {data.books.map((book) => (
                <article
                  key={book.id}
                  className="rounded-lg border border-slate-200 bg-white p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center hover:shadow-sm transition-shadow"
                >
                  <Link
                    to={`/buku/${book.slug}`}
                    className="md:col-span-2 block max-w-[140px]"
                  >
                    <BookCover
                      coverUrl={book.coverUrl}
                      title={book.title}
                      authorName={book.authorName}
                      imprint={book.imprint}
                      className="rounded-md"
                    />
                  </Link>

                  <div className="md:col-span-7 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={
                          book.imprint === 'KARYA'
                            ? 'font-semibold text-[#0D8A6A]'
                            : 'font-semibold text-[#1D4ED8]'
                        }
                      >
                        {book.imprint === 'KARYA'
                          ? 'Limena Karya'
                          : 'Limena Pustaka'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{book.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{book.isbn || 'ISBN'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{book.publishYear}</span>
                    </div>
                    <Link
                      to={`/buku/${book.slug}`}
                      className="block font-display text-2xl font-medium text-[#132A3E] hover:text-[#1D4ED8]"
                    >
                      {book.title}
                    </Link>
                    <p className="text-sm text-slate-600">
                      Oleh{' '}
                      <Link
                        to={`/penulis/${book.authorSlug || ''}`}
                        className="font-medium text-[#132A3E] hover:text-[#1D4ED8]"
                      >
                        {book.authorName}
                      </Link>{' '}
                      · <span className="tabular-nums">{book.pages} hlm</span>
                    </p>
                    <p className="font-editorial text-sm text-slate-600 line-clamp-2">
                      {book.synopsis}
                    </p>
                  </div>

                  <div className="md:col-span-3 flex flex-col md:items-end justify-between gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <div className="md:text-right">
                      <p className="text-xl font-semibold text-[#132A3E] tabular-nums">
                        {formatIdr(book.priceIdr)}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Stok {book.stock} eks
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/buku/${book.slug}`}>Detail</Link>
                      </Button>
                      <Button
                        variant={book.imprint === 'KARYA' ? 'karya' : 'pustaka'}
                        size="sm"
                        disabled={book.stock <= 0}
                        onClick={() =>
                          addItem({
                            bookId: book.id,
                            slug: book.slug,
                            title: book.title,
                            authorName: book.authorName,
                            imprint: book.imprint,
                            priceIdr: book.priceIdr,
                            coverUrl: book.coverUrl,
                            maxStock: book.stock,
                          })
                        }
                      >
                        Beli Buku
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            totalItems={data.total}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}
    </div>
  );
}
