import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Briefcase, FileText } from 'lucide-react';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useCart } from '../components/CartContext';
import { SeoHead } from '../components/SeoHead';
import { buildAuthorJsonLd } from '../lib/seo';
import {
  ArticleCard,
  BookGrid,
  type BookCardData,
} from '../components/ds/CatalogCards';

interface AuthorProfileResponse {
  author: {
    id?: string;
    slug: string;
    penName: string;
    affiliation: string | null;
    expertise: string | null;
    biography: string | null;
    avatarUrl: string | null;
  };
  books: BookCardData[];
  articles: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    imprintCode: string;
    publishedAt: string | null;
    readMinutes: number;
  }>;
}

export function AuthorProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCart();

  const { data, isLoading, isError, error, refetch } =
    useQuery<AuthorProfileResponse>({
      queryKey: ['public-author', slug],
      queryFn: async () => {
        const res = await fetch(`/api/authors/${slug}`);
        if (!res.ok) throw new Error('Profil penulis tidak ditemukan.');
        return res.json();
      },
      enabled: Boolean(slug),
    });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <LoadingState label="Memuat profil penulis..." rows={4} />
      </div>
    );
  }

  if (isError || !data?.author) {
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
            error instanceof Error
              ? error.message
              : 'Profil penulis tidak ditemukan.'
          }
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { author, books, articles } = data;
  const initials = author.penName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <SeoHead
        title={`${author.penName} — Profil Penulis LIMENA`}
        description={
          author.biography ||
          `Profil profesional, daftar buku, dan tulisan ${author.penName} di ekosistem penerbitan LIMENA.`
        }
        canonicalPath={`/penulis/${author.slug}`}
        ogType="profile"
        jsonLd={buildAuthorJsonLd(window.location.origin, author)}
      />

      <Link
        to="/buku"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#132A3E]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog Buku
      </Link>

      {/* Author Identity & Professional Profile */}
      <section className="rounded-lg border border-slate-200 bg-white p-8 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-3 flex flex-col items-start">
          {author.avatarUrl ? (
            <img
              src={author.avatarUrl}
              alt={`Foto ${author.penName}`}
              referrerPolicy="no-referrer"
              className="h-36 w-36 rounded-lg object-cover border border-slate-200"
            />
          ) : (
            <div className="h-36 w-36 rounded-lg bg-[#132A3E] text-white font-display text-4xl font-medium flex items-center justify-center">
              {initials || 'LN'}
            </div>
          )}
        </div>

        <div className="md:col-span-9 space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#1D4ED8]">
              Profil Penulis Resmi LIMENA
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#132A3E]">
              {author.penName}
            </h1>
            {author.affiliation && (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-600">
                <Briefcase className="h-4 w-4 text-[#0D8A6A]" />
                {author.affiliation}
              </p>
            )}
          </div>

          {author.expertise && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Bidang Keahlian
              </p>
              <p className="text-sm text-[#132A3E] mt-1">{author.expertise}</p>
            </div>
          )}

          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Biografi
            </p>
            <p className="font-editorial text-base text-slate-700 leading-relaxed max-w-2xl">
              {author.biography ||
                `${author.penName} adalah penulis kontributor dalam ekosistem penerbitan PT Lintas Menara Nalar.`}
            </p>
          </div>
        </div>
      </section>

      {/* Author Books */}
      <section className="space-y-6">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-[#1D4ED8]" />
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#132A3E]">
            Daftar Buku Karya {author.penName}
          </h2>
        </div>

        <BookGrid
          books={books}
          columns={3}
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

      {/* Related Articles */}
      {articles.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-slate-200">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#0D8A6A]" />
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#132A3E]">
              Artikel &amp; Esai Terkait
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((art) => (
              <ArticleCard
                key={art.id}
                title={art.title}
                excerpt={art.excerpt}
                category={art.category}
                imprintCode={art.imprintCode}
                readMinutes={art.readMinutes}
                publishedLabel={
                  art.publishedAt
                    ? new Date(art.publishedAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Redaksi'
                }
                to={`/artikel/${art.slug}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
