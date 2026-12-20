import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ShoppingBag,
  UserCheck,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { BookCover } from '../components/BookCover';
import { ErrorState, LoadingState } from '../components/StateViews';
import { formatIdr } from '../lib/domain';
import { useCart } from '../components/CartContext';
import { SeoHead } from '../components/SeoHead';
import { buildBookJsonLd } from '../lib/seo';
import { BookGrid, type BookCardData } from '../components/ds/CatalogCards';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

interface BookFormatOption {
  formatType: string;
  isbn: string | null;
  priceIdr: number;
  weightGrams: number | null;
  dimensions: string | null;
  isAvailable: boolean;
}

interface BookDetail {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  imprint: string;
  authorName: string;
  authorSlug: string;
  category: string;
  isbn: string | null;
  priceIdr: number;
  stock: number;
  pages: number;
  dimensions: string | null;
  publishYear: number;
  coverUrl: string | null;
  synopsis: string;
  tableOfContents: string | null;
  previewExcerpt: string | null;
}

interface BookDetailResponse {
  book: BookDetail;
  formats: BookFormatOption[];
  author: {
    slug: string;
    penName: string;
    affiliation: string | null;
    expertise: string | null;
    biography: string | null;
    avatarUrl: string | null;
  };
  relatedBooks: BookCardData[];
}

export function BookDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [selectedFormatType, setSelectedFormatType] = useState<string>('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const { addItem } = useCart();

  const { data, isLoading, isError, error, refetch } =
    useQuery<BookDetailResponse>({
      queryKey: ['book-detail', slug],
      queryFn: async () => {
        const res = await fetch(`/api/books/${slug}`);
        if (!res.ok) throw new Error('Buku tidak ditemukan dalam katalog.');
        return res.json();
      },
      enabled: Boolean(slug),
    });

  useEffect(() => {
    if (data?.formats?.length) {
      setSelectedFormatType(data.formats[0].formatType);
    }
  }, [data]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <LoadingState label="Memuat detail terbitan..." rows={5} />
      </div>
    );
  }

  if (isError || !data?.book) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link
          to="/buku"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-[#132A3E]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog Buku
        </Link>
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Buku tidak tersedia.'
          }
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { book, formats, author, relatedBooks } = data;
  const activeFormat =
    formats.find((f) => f.formatType === selectedFormatType) ?? formats[0];
  const activePrice = activeFormat?.priceIdr ?? book.priceIdr;
  const activeIsbn = activeFormat?.isbn ?? book.isbn;
  const activeDimensions =
    activeFormat?.dimensions ?? book.dimensions ?? '14 x 21 cm';

  const formatLabel = (fmt: string) =>
    fmt === 'PAPERBACK'
      ? 'Paperback (Softcover)'
      : fmt === 'HARDCOVER'
        ? 'Hardcover Koleksi'
        : fmt;

  const handleAdd = (goToCheckout: boolean) => {
    addItem(
      {
        bookId: book.id,
        slug: book.slug,
        title: activeFormat
          ? `${book.title} (${activeFormat.formatType})`
          : book.title,
        authorName: book.authorName,
        imprint: book.imprint,
        priceIdr: activePrice,
        coverUrl: book.coverUrl,
        maxStock: book.stock,
      },
      qty,
    );
    if (goToCheckout) {
      navigate('/checkout');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <SeoHead
        title={`${book.title} — ${book.authorName}`}
        description={book.synopsis}
        canonicalPath={`/buku/${book.slug}`}
        ogType="book"
        jsonLd={buildBookJsonLd(window.location.origin, {
          ...book,
          priceIdr: activePrice,
          isbn: activeIsbn,
        })}
      />

      <Link
        to="/buku"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#132A3E]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog Buku LIMENA
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-slate-200 overflow-hidden bg-white">
            <BookCover
              coverUrl={book.coverUrl}
              title={book.title}
              authorName={book.authorName}
              imprint={book.imprint}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setPreviewOpen(true)}
          >
            <BookOpen className="h-4 w-4" />
            Baca Pratinjau Buku (Bab 1 &amp; Daftar Isi)
          </Button>
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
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
              <Link
                to={`/buku?category=${encodeURIComponent(book.category)}`}
                className="hover:text-[#132A3E]"
              >
                {book.category}
              </Link>
            </div>

            <h1 className="font-display text-4xl font-medium text-[#132A3E] leading-tight">
              {book.title}
            </h1>
            {book.subtitle && (
              <p className="font-editorial text-lg text-slate-600">
                {book.subtitle}
              </p>
            )}
            <p className="text-sm font-medium text-slate-700">
              Penulis:{' '}
              <Link
                to={`/penulis/${author.slug}`}
                className="text-[#1D4ED8] hover:underline underline-offset-4"
              >
                {book.authorName}
              </Link>
            </p>
          </div>

          {/* Format Picker + Purchase Module */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
            {formats.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Pilih Format Edisi
                </p>
                <div className="flex flex-wrap gap-2">
                  {formats.map((fmt) => (
                    <button
                      key={fmt.formatType}
                      type="button"
                      onClick={() => setSelectedFormatType(fmt.formatType)}
                      className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        (activeFormat?.formatType ?? '') === fmt.formatType
                          ? 'border-[#132A3E] bg-[#132A3E] text-white'
                          : 'border-slate-300 bg-white text-[#132A3E] hover:bg-slate-50'
                      }`}
                    >
                      {formatLabel(fmt.formatType)} · {formatIdr(fmt.priceIdr)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-baseline justify-between gap-4 pt-2 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Harga Resmi</p>
                <p className="text-3xl font-semibold text-[#132A3E] tabular-nums">
                  {formatIdr(activePrice)}
                </p>
              </div>
              <p className="text-sm text-slate-600 tabular-nums">
                Tersedia {book.stock} eksemplar
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-slate-300 rounded-md bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-10 w-10 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                  aria-label="Kurangi jumlah"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((q) => Math.min(Math.max(1, book.stock), q + 1))
                  }
                  className="h-10 w-10 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                  aria-label="Tambah jumlah"
                >
                  +
                </button>
              </div>

              <Button
                variant={book.imprint === 'KARYA' ? 'karya' : 'pustaka'}
                size="lg"
                disabled={book.stock <= 0}
                onClick={() => handleAdd(false)}
              >
                <ShoppingBag className="h-4 w-4" />
                {book.stock > 0 ? 'Tambah ke Keranjang' : 'Stok Habis'}
              </Button>

              <Button
                variant="outline"
                size="lg"
                disabled={book.stock <= 0}
                onClick={() => handleAdd(true)}
              >
                Beli Sekarang
              </Button>
            </div>
          </div>

          {/* Complete Bibliographic Metadata */}
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-5 py-5 border-y border-slate-200 text-sm">
            <div>
              <dt className="text-xs text-slate-500">ISBN</dt>
              <dd className="font-mono text-xs text-[#132A3E] mt-1">
                {activeIsbn || 'Dalam proses'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Tahun Terbit</dt>
              <dd className="font-medium text-[#132A3E] mt-1 tabular-nums">
                {book.publishYear}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Jumlah Halaman</dt>
              <dd className="font-medium text-[#132A3E] mt-1 tabular-nums">
                {book.pages} halaman
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Dimensi</dt>
              <dd className="font-medium text-[#132A3E] mt-1">
                {activeDimensions}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Format</dt>
              <dd className="font-medium text-[#132A3E] mt-1">
                {activeFormat ? formatLabel(activeFormat.formatType) : 'Paperback'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Penerbit</dt>
              <dd className="font-medium text-[#132A3E] mt-1">
                PT Lintas Menara Nalar
              </dd>
            </div>
          </dl>

          {/* Synopsis */}
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-medium text-[#132A3E]">
              Deskripsi &amp; Sinopsis
            </h2>
            <p className="font-editorial text-base text-slate-700 leading-relaxed max-w-prose">
              {book.synopsis}
            </p>
          </div>

          {/* Table of Contents */}
          {book.tableOfContents && (
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <h2 className="font-display text-2xl font-medium text-[#132A3E]">
                Daftar Isi
              </h2>
              <div className="rounded-lg border border-slate-200 bg-white p-5 font-editorial text-sm text-slate-700 whitespace-pre-line leading-loose">
                {book.tableOfContents}
              </div>
            </div>
          )}

          {/* Author Profile Box */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-md bg-[#132A3E] text-white font-display text-lg flex items-center justify-center shrink-0">
                  {author.penName
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n) => n[0]?.toUpperCase())
                    .join('')}
                </div>
                <div>
                  <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    Profil Penulis
                  </p>
                  <h3 className="font-display text-xl font-medium text-[#132A3E]">
                    {author.penName}
                  </h3>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to={`/penulis/${author.slug}`}>
                  Lihat Profil
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            {author.affiliation && (
              <p className="text-xs font-medium text-slate-500">
                {author.affiliation}
              </p>
            )}
            {author.biography && (
              <p className="font-editorial text-sm text-slate-600 leading-relaxed">
                {author.biography}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Related Books */}
      {relatedBooks.length > 0 && (
        <section className="pt-10 border-t border-slate-200 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl font-medium text-[#132A3E]">
              Buku Terkait Lainnya
            </h2>
            <Link
              to={`/buku?category=${encodeURIComponent(book.category)}`}
              className="text-sm font-medium text-[#1D4ED8] hover:underline"
            >
              Jelajahi Kategori Ini
            </Link>
          </div>
          <BookGrid
            books={relatedBooks}
            columns={4}
            onAddToCart={(b) =>
              addItem({
                bookId: b.id,
                slug: b.slug,
                title: b.title,
                authorName: b.authorName,
                imprint: b.imprint,
                priceIdr: b.priceIdr,
                coverUrl: b.coverUrl ?? null,
                maxStock: b.stock,
              })
            }
          />
        </section>
      )}

      {/* Book Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-[#132A3E]">
              Pratinjau Buku: {book.title}
            </DialogTitle>
            <DialogDescription>
              Kutipan pembuka resmi terbitan {book.imprint === 'KARYA' ? 'Limena Karya' : 'Limena Pustaka'} · Oleh {book.authorName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 pt-2">
            {book.tableOfContents && (
              <div className="rounded-md border border-slate-200 bg-[#F8F9FA] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Struktur Daftar Isi
                </p>
                <p className="font-editorial text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {book.tableOfContents}
                </p>
              </div>
            )}

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                Cuplikan Bab Pembuka
              </p>
              <div className="font-editorial text-base text-slate-800 whitespace-pre-line leading-relaxed">
                {book.previewExcerpt || book.synopsis}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-200">
              <Button variant="outline" onClick={() => setPreviewOpen(false)}>
                Tutup Pratinjau
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
