import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ErrorState, LoadingState } from '../components/StateViews';
import { SeoHead } from '../components/SeoHead';
import { buildArticleJsonLd } from '../lib/seo';
import { ArticleCard } from '../components/ds/CatalogCards';

interface ArticleDetailResponse {
  article: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    body: string;
    category: string;
    imprintCode: string;
    authorName: string;
    authorSlug: string;
    coverImageUrl: string | null;
    readMinutes: number;
    publishedAt: string | null;
  };
  relatedArticles: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    imprintCode: string;
    readMinutes: number;
    publishedAt: string | null;
  }>;
}

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data, isLoading, isError, error, refetch } =
    useQuery<ArticleDetailResponse>({
      queryKey: ['public-article', slug],
      queryFn: async () => {
        const res = await fetch(`/api/articles/${slug}`);
        if (!res.ok) throw new Error('Artikel tidak ditemukan.');
        return res.json();
      },
      enabled: Boolean(slug),
    });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        <LoadingState label="Memuat artikel..." rows={5} />
      </div>
    );
  }

  if (isError || !data?.article) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link
          to="/artikel"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-[#132A3E]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Artikel
        </Link>
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Artikel tidak ditemukan.'
          }
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { article, relatedArticles } = data;
  const paragraphs = article.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <SeoHead
        title={article.title}
        description={article.excerpt}
        canonicalPath={`/artikel/${article.slug}`}
        ogType="article"
        jsonLd={buildArticleJsonLd(window.location.origin, article)}
      />

      <article className="mx-auto max-w-2xl space-y-8">
        <Link
          to="/artikel"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#132A3E]"
        >
          <ArrowLeft className="h-4 w-4" />
          Semua Artikel Redaksi
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span
              className={`font-semibold ${
                article.imprintCode === 'KARYA'
                  ? 'text-[#0D8A6A]'
                  : 'text-[#1D4ED8]'
              }`}
            >
              {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {article.publishedAt
                ? new Date(article.publishedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : 'Terbitan LIMENA'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.readMinutes} menit baca</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#132A3E] leading-tight">
            {article.title}
          </h1>

          <p className="font-editorial text-lg text-slate-600 leading-relaxed">
            {article.excerpt}
          </p>

          <p className="text-sm text-slate-600 pt-2 border-t border-slate-200">
            Ditulis oleh{' '}
            <Link
              to={`/penulis/${article.authorSlug}`}
              className="font-semibold text-[#132A3E] hover:text-[#1D4ED8]"
            >
              {article.authorName}
            </Link>
          </p>
        </header>

        {article.coverImageUrl && (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 aspect-[16/9]">
            <img
              src={article.coverImageUrl}
              alt={article.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="font-editorial text-base sm:text-lg text-slate-800 leading-relaxed space-y-6">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </article>

      {relatedArticles.length > 0 && (
        <section className="pt-12 border-t border-slate-200 space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#132A3E]">
            Baca Juga Artikel Lainnya
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => (
              <ArticleCard
                key={rel.id}
                title={rel.title}
                excerpt={rel.excerpt}
                category={rel.category}
                imprintCode={rel.imprintCode}
                readMinutes={rel.readMinutes}
                publishedLabel={
                  rel.publishedAt
                    ? new Date(rel.publishedAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Redaksi'
                }
                to={`/artikel/${rel.slug}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
