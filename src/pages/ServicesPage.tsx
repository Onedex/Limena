import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Layers,
  ListChecks,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { ErrorState, LoadingState } from '../components/StateViews';
import { formatIdr } from '../lib/domain';
import { SeoHead } from '../components/SeoHead';
import { buildServiceJsonLd } from '../lib/seo';
import { ServiceRequestForm } from '../components/karya/ServiceRequestForm';

interface ServicePackage {
  id: string;
  code: string;
  name: string;
  tier: string;
  priceIdr: number;
  turnaroundDays: number;
  featuresSummary: string;
}

interface ServiceAddon {
  id: string;
  name: string;
  description: string;
  priceIdr: number;
  estimatedDays: number;
}

interface ServiceDetail {
  id: number;
  slug: string;
  code: string;
  name: string;
  category: string;
  summary: string;
  deliverables: string;
  scopeItems?: string[] | null;
  processSteps?: Array<{ step: string; detail: string }> | null;
  requirementsList?: string[] | null;
  faqs?: Array<{ question: string; answer: string }> | null;
  basePriceIdr: number;
  estimatedDays: number;
  isGhostwriting?: boolean;
  packages?: ServicePackage[];
  addons?: ServiceAddon[];
}

export function ServicesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const { data, isLoading, isError, error, refetch } = useQuery<{
    services: ServiceDetail[];
  }>({
    queryKey: ['services-catalog-full'],
    queryFn: async () => {
      const res = await fetch('/api/services');
      if (!res.ok) throw new Error('Gagal memuat katalog layanan.');
      return res.json();
    },
  });

  const services = data?.services ?? [];
  const activeService =
    services.find((s) => s.slug === slug) ?? services[0] ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <SeoHead
        title={
          activeService && slug
            ? `${activeService.name} — Layanan Limena Karya`
            : 'Layanan Penerbitan & Pengembangan Naskah — Limena Karya'
        }
        description={
          activeService?.summary ||
          'Layanan profesional Limena Karya meliputi ghostwriting, editing & proofreading, desain sampul, layout buku, paket penerbitan, percetakan, ISBN, dan konsultasi.'
        }
        canonicalPath={slug ? `/layanan/${slug}` : '/layanan'}
        jsonLd={
          activeService
            ? buildServiceJsonLd(window.location.origin, activeService)
            : undefined
        }
      />

      {/* Header */}
      <section className="rounded-lg border border-slate-200 bg-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#0D8A6A]">
            Limena Karya · PT Lintas Menara Nalar
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#132A3E] leading-tight">
            Layanan Penerbitan Profesional &amp; Pengembangan Naskah
          </h1>
          <p className="font-editorial text-base sm:text-lg text-slate-600 leading-relaxed">
            Sembilan layanan terstruktur untuk penulis perorangan, akademisi, dan
            institusi. Setiap proyek mengikuti alur Request → Review → Quotation →
            Approval → Contract → Invoice → Payment → Production.
          </p>
        </div>
        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-stretch lg:justify-self-end lg:w-64">
          <Button
            variant="karya"
            size="lg"
            onClick={() => {
              const el = document.getElementById('form-pengajuan-layanan');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              } else {
                navigate(
                  activeService
                    ? `/pelanggan?serviceId=${activeService.id}`
                    : '/pelanggan',
                );
              }
            }}
          >
            Ajukan Layanan Sekarang
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link to="/pelanggan">Buka Portal Pelanggan</Link>
          </Button>
        </div>
      </section>

      {isLoading && <LoadingState label="Memuat 9 layanan Limena Karya..." rows={5} />}
      {isError && (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Gagal memuat layanan.'
          }
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && services.length > 0 && activeService && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Navigator: All 9 Services */}
          <aside className="lg:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-1">
              Pilih Layanan ({services.length})
            </p>
            <nav aria-label="Daftar 9 layanan Limena Karya" className="space-y-2">
              {services.map((svc, idx) => {
                const isSelected = svc.id === activeService.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      setOpenFaqIdx(0);
                      navigate(`/layanan/${svc.slug}`);
                    }}
                    className={`w-full text-left rounded-lg border p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0D8A6A] bg-[#0D8A6A]/5 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-mono">
                        {String(idx + 1).padStart(2, '0')} · {svc.code}
                      </span>
                      <span className="tabular-nums font-semibold text-[#132A3E]">
                        {formatIdr(svc.basePriceIdr)}
                      </span>
                    </div>
                    <p
                      className={`font-display text-lg font-medium mt-1 ${
                        isSelected ? 'text-[#0D8A6A]' : 'text-[#132A3E]'
                      }`}
                    >
                      {svc.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{svc.category}</p>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Panel: Complete 7-Part Breakdown */}
          <article className="lg:col-span-8 rounded-lg border border-slate-200 bg-white p-7 sm:p-10 space-y-10">
            {/* 1. Deskripsi & Pricing Overview */}
            <header className="space-y-4 pb-8 border-b border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold tracking-wider uppercase text-[#0D8A6A]">
                  {activeService.category} · {activeService.code}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-500 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  Estimasi pengerjaan ±{activeService.estimatedDays} hari kerja
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#132A3E]">
                {activeService.name}
              </h2>
              <p className="font-editorial text-base text-slate-700 leading-relaxed">
                {activeService.summary}
              </p>

              <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">Investasi mulai dari</p>
                  <p className="text-2xl font-semibold text-[#132A3E] tabular-nums">
                    {formatIdr(activeService.basePriceIdr)}
                  </p>
                </div>
                <Button
                  variant="karya"
                  size="lg"
                  onClick={() => {
                    const el = document.getElementById('form-pengajuan-layanan');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      navigate(`/pelanggan?serviceId=${activeService.id}`);
                    }
                  }}
                >
                  Ajukan Layanan {activeService.name}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </header>

            {/* 2. Cakupan Pekerjaan */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#132A3E]">
                <Layers className="h-4 w-4 text-[#0D8A6A]" />
                <h3>Cakupan Pekerjaan</h3>
              </div>
              <ul className="space-y-2.5">
                {(activeService.scopeItems ?? []).map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#0D8A6A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 3. Hasil yang Diterima Pelanggan */}
            <section className="rounded-lg border border-slate-200 bg-[#F8F9FA] p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#132A3E]">
                <FileCheck2 className="h-4 w-4 text-[#0D8A6A]" />
                <h3>Hasil yang Diterima Pelanggan</h3>
              </div>
              <p className="font-editorial text-sm sm:text-base text-slate-700 leading-relaxed">
                {activeService.deliverables}
              </p>
            </section>

            {/* 4. Proses Pengerjaan */}
            <section className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#132A3E]">
                Proses Pengerjaan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(activeService.processSteps ?? []).map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-md border border-slate-200 p-4 space-y-1.5"
                  >
                    <p className="text-sm font-semibold text-[#132A3E]">
                      {p.step}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {p.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Persyaratan */}
            <section className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#132A3E]">
                <ListChecks className="h-4 w-4 text-[#0D8A6A]" />
                <h3>Persyaratan Dokumen &amp; Materi</h3>
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                {(activeService.requirementsList ?? []).map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </section>

            {/* Optional Tiers if available */}
            {activeService.packages && activeService.packages.length > 0 && (
              <section className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#132A3E]">
                  Pilihan Paket Tersedia
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeService.packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="rounded-md border border-slate-200 bg-[#F8F9FA] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono">{pkg.tier}</span>
                        <span className="tabular-nums">
                          {pkg.turnaroundDays} hari
                        </span>
                      </div>
                      <p className="font-display text-lg font-medium text-[#132A3E]">
                        {pkg.name}
                      </p>
                      <p className="text-xs text-slate-600">
                        {pkg.featuresSummary}
                      </p>
                      <p className="text-sm font-semibold text-[#0D8A6A] tabular-nums pt-1">
                        {formatIdr(pkg.priceIdr)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Add-ons from DB */}
            {activeService.addons && activeService.addons.length > 0 && (
              <section className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#132A3E]">
                  Layanan Tambahan (Add-on)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeService.addons.map((addon) => (
                    <div
                      key={addon.id}
                      className="rounded-md border border-slate-200 bg-white p-4 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#132A3E]">
                          {addon.name}
                        </p>
                        <span className="font-mono text-xs font-semibold text-[#0D8A6A] whitespace-nowrap tabular-nums">
                          +{formatIdr(addon.priceIdr)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{addon.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 6. FAQ Accordion */}
            <section className="space-y-3 pt-4 border-t border-slate-200">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#132A3E]">
                Pertanyaan yang Sering Diajukan (FAQ)
              </h3>
              <div className="divide-y divide-slate-200 rounded-md border border-slate-200">
                {(activeService.faqs ?? []).map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx} className="bg-white">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-[#132A3E] hover:bg-slate-50 cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 7. Embedded Service Request Form */}
            <section
              id="form-pengajuan-layanan"
              className="scroll-mt-24 pt-6 border-t border-slate-200 space-y-4"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0D8A6A]">
                  Form Pengajuan Layanan
                </p>
                <h3 className="font-display text-2xl font-medium text-[#132A3E] mt-1">
                  Ajukan Proyek {activeService.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Harga final akan dirinci melalui quotation resmi setelah tim
                  Limena Karya meninjau kebutuhan proyek Anda.
                </p>
              </div>
              <ServiceRequestForm
                services={services}
                selectedServiceId={activeService.id}
                onSuccess={() => navigate('/pelanggan')}
              />
            </section>
          </article>
        </div>
      )}
    </div>
  );
}
