import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  accent = 'navy',
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  accent?: 'navy' | 'pustaka' | 'karya';
  className?: string;
}) {
  const eyebrowColor =
    accent === 'pustaka'
      ? 'text-[#1D4ED8]'
      : accent === 'karya'
        ? 'text-[#0D8A6A]'
        : 'text-slate-500';

  return (
    <div
      className={cn(
        'flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200',
        className,
      )}
    >
      <div className="max-w-2xl space-y-2">
        {eyebrow && (
          <p className={cn('text-xs font-semibold tracking-wider uppercase', eyebrowColor)}>
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#132A3E]">
          {title}
        </h2>
        {description && (
          <p className="font-editorial text-sm sm:text-base text-slate-600 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#132A3E] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 transition-colors"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function HeroSection({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  metrics,
  imageSrc,
  imageAlt,
  accent = 'pustaka',
  className,
}: {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction: { label: string; to?: string; onClick?: () => void };
  secondaryAction?: { label: string; to?: string; onClick?: () => void };
  metrics?: Array<{ value: string; label: string }>;
  imageSrc?: string;
  imageAlt?: string;
  accent?: 'pustaka' | 'karya' | 'navy';
  className?: string;
}) {
  const primaryVariant =
    accent === 'karya' ? 'karya' : accent === 'pustaka' ? 'pustaka' : 'default';

  return (
    <section className={cn('border-b border-slate-200 bg-white', className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">
              {eyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight leading-[1.12] text-[#132A3E]">
              {title}
            </h1>
            <p className="font-editorial text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {primaryAction.to ? (
                <Button variant={primaryVariant} size="lg" asChild>
                  <Link to={primaryAction.to}>{primaryAction.label}</Link>
                </Button>
              ) : (
                <Button
                  variant={primaryVariant}
                  size="lg"
                  onClick={primaryAction.onClick}
                >
                  {primaryAction.label}
                </Button>
              )}

              {secondaryAction &&
                (secondaryAction.to ? (
                  <Button variant="outline" size="lg" asChild>
                    <Link to={secondaryAction.to}>{secondaryAction.label}</Link>
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={secondaryAction.onClick}
                  >
                    {secondaryAction.label}
                  </Button>
                ))}
            </div>
          </div>

          {metrics && metrics.length > 0 && (
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200">
              {metrics.map((metric) => (
                <div key={metric.label}>
                  <p className="font-display text-lg sm:text-2xl font-medium text-[#132A3E] tabular-nums whitespace-nowrap">
                    {metric.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{metric.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          {imageSrc ? (
            <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img
                src={imageSrc}
                alt={imageAlt || title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="h-full min-h-[260px] rounded-xl border border-slate-200 bg-[#132A3E] p-8 text-white flex flex-col justify-between">
              <p className="text-xs tracking-widest uppercase text-white/70">
                PT Lintas Menara Nalar
              </p>
              <p className="font-display text-2xl leading-snug">
                &ldquo;Setiap gagasan punya ruang untuk tumbuh.&rdquo;
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
