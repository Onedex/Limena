import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Layers, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/button';
import { SeoHead } from '../components/SeoHead';
import { buildOrganizationJsonLd } from '../lib/seo';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <SeoHead
        title="Tentang PT Lintas Menara Nalar & LIMENA"
        description="Mengenal PT Lintas Menara Nalar, rumah bagi ekosistem penerbitan kurasi Limena Pustaka dan layanan penerbitan profesional Limena Karya."
        canonicalPath="/tentang-kami"
        jsonLd={buildOrganizationJsonLd(window.location.origin)}
      />

      {/* Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#1D4ED8]">
            PT Lintas Menara Nalar · Tentang Kami
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#132A3E] leading-tight">
            Membangun rumah penerbitan modern yang jujur pada mutu isi dan
            transparansi tata kelola.
          </h1>
          <p className="font-editorial text-lg text-slate-600 leading-relaxed">
            LIMENA didirikan oleh PT Lintas Menara Nalar untuk menjembatani dua
            kebutuhan besar ekosistem perbukuan Indonesia: penerbitan berbasis
            kurasi editorial yang ketat serta layanan produksi buku profesional
            yang terbuka dan terukur.
          </p>
        </div>
        <div className="lg:col-span-5 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 aspect-[4/3]">
          <img
            src="/src/assets/images/hero_limena_atelier_1797762632483.jpg"
            alt="Ruang kerja redaksi PT Lintas Menara Nalar"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* Dual Imprint */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-lg border border-slate-200 bg-white p-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            <BookOpen className="h-4 w-4" />
            <span>Limena Pustaka</span>
          </div>
          <h2 className="font-display text-2xl font-medium text-[#132A3E]">
            &ldquo;Setiap gagasan punya ruang untuk tumbuh.&rdquo;
          </h2>
          <p className="font-editorial text-sm sm:text-base text-slate-600 leading-relaxed">
            Imprint utama yang menerbitkan karya nonfiksi, humaniora, sastra,
            dan referensi strategis berdasarkan seleksi dewan redaksi. Penulis
            tidak dikenakan biaya penerbitan dan menerima laporan royalti
            penjualan secara berkala.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D8A6A]">
            <Layers className="h-4 w-4" />
            <span>Limena Karya</span>
          </div>
          <h2 className="font-display text-2xl font-medium text-[#132A3E]">
            Pendampingan Naskah hingga Cetak Profesional
          </h2>
          <p className="font-editorial text-sm sm:text-base text-slate-600 leading-relaxed">
            Divisi jasa penerbitan profesional untuk individu, dosen, peneliti,
            maupun korporasi yang membutuhkan ghostwriting, penyuntingan EYD V,
            desain sampul, tata letak tipografi, administrasi ISBN, dan cetak.
          </p>
        </div>
      </section>

      {/* Core Principles */}
      <section className="rounded-lg border border-slate-200 bg-white p-8 sm:p-10 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">
            Prinsip Kerja Redaksi
          </p>
          <h2 className="font-display text-3xl font-medium text-[#132A3E]">
            Etika Penerbitan PT Lintas Menara Nalar
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <ShieldCheck className="h-5 w-5 text-[#1D4ED8]" />
            <h3 className="font-display text-xl font-medium text-[#132A3E]">
              Pemisahan Tegas Kurasi &amp; Jasa
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Naskah kurasi Grade B tidak pernah otomatis diubah menjadi pesanan
              berbayar. Keputusan selalu berada di tangan penulis dengan
              persetujuan eksplisit.
            </p>
          </div>
          <div className="space-y-2">
            <Compass className="h-5 w-5 text-[#0D8A6A]" />
            <h3 className="font-display text-xl font-medium text-[#132A3E]">
              Standar Kerajinan Buku
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dari penyuntingan substantif, penataan margin bookpaper, hingga
              uji bukti cetak fisik, setiap judul mengikuti enam fase produksi
              terkendali.
            </p>
          </div>
          <div className="space-y-2">
            <BookOpen className="h-5 w-5 text-[#E8A317]" />
            <h3 className="font-display text-xl font-medium text-[#132A3E]">
              Transparansi Penjualan &amp; Royalti
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Seluruh transaksi toko buku dan laporan royalti tercatat dalam satu
              sistem terintegrasi sehingga penulis memiliki visibilitas penuh.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
          <Button variant="pustaka" asChild>
            <Link to="/program-penulis">
              Pelajari Program Penulis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/kontak">Hubungi PT Lintas Menara Nalar</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
