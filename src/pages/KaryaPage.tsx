import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, FileCheck2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { ErrorState, LoadingState } from '../components/StateViews';
import { formatIdr } from '../lib/domain';

interface ServiceItem {
  id: number;
  slug: string;
  code: string;
  name: string;
  category: string;
  summary: string;
  deliverables: string;
  basePriceIdr: number;
  estimatedDays: number;
}

const WORKFLOW_STEPS = [
  '01. Request',
  '02. Review',
  '03. Quotation',
  '04. Approval',
  '05. Contract',
  '06. Invoice',
  '07. Payment',
  '08. Production',
];

export function KaryaPage() {
  const navigate = useNavigate();

  const { data, isLoading, isError, error, refetch } = useQuery<{
    services: ServiceItem[];
  }>({
    queryKey: ['services-catalog'],
    queryFn: async () => {
      const res = await fetch('/api/services');
      if (!res.ok) throw new Error('Gagal memuat daftar layanan.');
      return res.json();
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Karya Hero */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#0D8A6A]">
            Imprint Layanan Profesional · Limena Karya
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#132A3E] leading-tight">
            Pendampingan editorial dan produksi buku terstandar industri.
          </h1>
          <p className="font-editorial text-lg text-slate-600 leading-relaxed">
            Limena Karya melayani penulis perorangan, peneliti, akademisi,
            serta institusi yang membutuhkan jasa penulisan, penyuntingan,
            proofreading, desain grafis buku, pengurusan ISBN, hingga percetakan berkualitas.
          </p>
          <div className="pt-2">
            <Button
              variant="karya"
              size="lg"
              onClick={() => navigate('/pelanggan')}
            >
              Ajukan Permintaan Layanan
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[280px]">
          <img
            src="/src/assets/images/karya_craft_studio_1797762634061.jpg"
            alt="Studio produksi Limena Karya dengan sampel penjilidan buku"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* 8-Step Transparent Workflow */}
      <section className="space-y-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">
            Alur Layanan Resmi
          </p>
          <h2 className="font-display text-3xl font-medium text-[#132A3E]">
            Prosedur Transparan dari Request hingga Production
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step}
              className="rounded-md border border-slate-200 bg-white p-3.5 text-xs font-medium text-[#132A3E] leading-snug"
            >
              {step}
            </div>
          ))}
        </div>
      </section>

      {/* 9 Services Grid */}
      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-medium text-[#132A3E]">
            Sembilan Layanan Utama Limena Karya
          </h2>
          <p className="text-sm text-slate-600">
            Pilih layanan sesuai kebutuhan proyek naskah Anda untuk menerima
            penawaran harga resmi (quotation).
          </p>
        </div>

        {isLoading && <LoadingState label="Memuat katalog layanan..." rows={4} />}
        {isError && (
          <ErrorState
            message={
              error instanceof Error ? error.message : 'Gagal memuat layanan.'
            }
            onRetry={() => refetch()}
          />
        )}

        {data && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.services.map((svc) => (
              <div
                key={svc.id}
                className="rounded-lg border border-slate-200 bg-white p-7 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-[#0D8A6A]">
                      {svc.category}
                    </span>
                    <span className="font-mono">{svc.code}</span>
                  </div>
                  <h3 className="font-display text-2xl font-medium text-[#132A3E]">
                    {svc.name}
                  </h3>
                  <p className="font-editorial text-sm text-slate-600 leading-relaxed">
                    {svc.summary}
                  </p>
                  <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-600">
                    <FileCheck2 className="h-4 w-4 text-[#0D8A6A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#132A3E]">Keluaran:</strong>{' '}
                      {svc.deliverables}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Estimasi mulai dari</p>
                    <p className="text-base font-semibold text-[#132A3E] tabular-nums">
                      {formatIdr(svc.basePriceIdr)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      {svc.estimatedDays} hari kerja
                    </span>
                    <Button
                      variant="karya"
                      size="sm"
                      onClick={() =>
                        navigate(`/pelanggan?serviceId=${svc.id}`)
                      }
                    >
                      Pesan Layanan
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
