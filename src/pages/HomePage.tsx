import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Layers,
  Mail,
  MessageSquare,
  PenTool,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/primitives';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useCart } from '../components/CartContext';
import { SeoHead } from '../components/SeoHead';
import { buildOrganizationJsonLd } from '../lib/seo';
import {
  ArticleCard,
  BookGrid,
  CategoryCard,
  ServiceCard,
  type BookCardData,
} from '../components/ds/CatalogCards';
import { SectionHeading } from '../components/ds/EditorialSections';

interface OverviewResponse {
  featuredBooks: BookCardData[];
  newestBooks: BookCardData[];
  totalBooks: number;
  categories: Array<{
    slug: string;
    name: string;
    description: string;
    bookCount: number;
  }>;
  services: Array<{
    id: number;
    slug: string;
    code: string;
    name: string;
    category: string;
    summary: string;
    deliverables: string;
    basePriceIdr: number;
    estimatedDays: number;
  }>;
  latestArticles: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    imprintCode: string;
    publishedAt: string | null;
    readMinutes: number;
  }>;
  stats: {
    totalBooks: number;
    totalServices: number;
    totalAuthors: number;
    totalArticles: number;
  };
}

const PUBLISHING_FLOW = [
  {
    step: '01',
    title: 'Kirim Naskah atau Konsultasi',
    description:
      'Ajukan manuskrip lengkap ke dewan redaksi Limena Pustaka atau konsultasikan kerangka gagasan Anda bersama editor Limena Karya.',
  },
  {
    step: '02',
    title: 'Kurasi Editorial & Evaluasi Grade',
    description:
      'Setiap naskah mendapat laporan evaluasi tertulis. Grade A ditawarkan terbit penuh oleh Limena Pustaka; Grade B memiliki opsi pengembangan sukarela.',
  },
  {
    step: '03',
    title: 'Penyuntingan, Sampul & Layout',
    description:
      'Tim editorial dan desain merawat struktur bahasa, tata letak tipografi bookpaper, identitas sampul, serta pengurusan ISBN resmi.',
  },
  {
    step: '04',
    title: 'Cetak, Distribusi & Royalti',
    description:
      'Terbitan diproduksi dengan kontrol mutu ketat, dipasarkan di toko buku resmi LIMENA, serta dilaporkan royaltinya secara transparan.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterName, setNewsletterName] = useState('');
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);
  const [subscribedMessage, setSubscribedMessage] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery<OverviewResponse>({
    queryKey: ['public-overview'],
    queryFn: async () => {
      const res = await fetch('/api/public/overview');
      if (!res.ok) throw new Error('Gagal memuat data ekosistem LIMENA.');
      return res.json();
    },
  });

  const handleAddBookToCart = (book: BookCardData) => {
    addItem({
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      authorName: book.authorName,
      imprint: book.imprint,
      priceIdr: book.priceIdr,
      coverUrl: book.coverUrl ?? null,
      maxStock: book.stock,
    });
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNewsletter(true);
    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newsletterEmail.trim(),
          name: newsletterName.trim() || undefined,
          source: 'HOMEPAGE',
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || 'Gagal mendaftar buletin.');
      }
      setSubscribedMessage(payload.message);
      setNewsletterEmail('');
      setNewsletterName('');
      toast.success(payload.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mendaftar newsletter.');
    } finally {
      setSubmittingNewsletter(false);
    }
  };

  return (
    <div>
      <SeoHead
        title="LIMENA — Penerbitan Buku & Layanan Editorial PT Lintas Menara Nalar"
        description="Setiap gagasan punya ruang untuk tumbuh. LIMENA memadukan penerbit kurasi Limena Pustaka dan layanan penerbitan profesional Limena Karya dalam satu ekosistem."
        canonicalPath="/"
        jsonLd={buildOrganizationJsonLd(window.location.origin)}
      />

      {/* 1. Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8 py-2">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-widest uppercase text-slate-500">
                PT Lintas Menara Nalar · Ekosistem Penerbitan Buku
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.1] font-medium text-[#132A3E]">
                Setiap gagasan punya ruang untuk tumbuh.
              </h1>
              <p className="font-editorial text-lg text-slate-600 leading-relaxed max-w-xl">
                LIMENA memadukan penerbitan kurasi bermutu melalui{' '}
                <span className="font-semibold text-[#1D4ED8]">
                  Limena Pustaka
                </span>{' '}
                dan layanan pengembangan naskah serta produksi profesional
                melalui{' '}
                <span className="font-semibold text-[#0D8A6A]">
                  Limena Karya
                </span>{' '}
                dalam satu ekosistem terpadu.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="pustaka" size="lg" asChild>
                  <Link to="/buku">
                    Jelajahi Buku
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link to="/program-penulis">Terbitkan Buku</Link>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-6 border-t border-slate-200">
                <div>
                  <p className="text-lg sm:text-2xl font-semibold text-[#132A3E] tabular-nums whitespace-nowrap">
                    2 Imprint
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pustaka &amp; Karya
                  </p>
                </div>
                <div>
                  <p className="text-lg sm:text-2xl font-semibold text-[#132A3E] tabular-nums whitespace-nowrap">
                    {data?.stats?.totalServices ?? 8} Layanan
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Naskah hingga Cetak
                  </p>
                </div>
                <div>
                  <p className="text-lg sm:text-2xl font-semibold text-[#132A3E] tabular-nums whitespace-nowrap">
                    {data?.totalBooks ?? 9} Terbitan
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Katalog Resmi
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[340px] lg:min-h-[480px] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <img
                src="/src/assets/images/hero_limena_atelier_1797762632483.jpg"
                alt="Ruang kerja editorial LIMENA dengan tumpukan buku dan naskah cetak"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Buku Unggulan */}
      <section className="border-t border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Buku Unggulan"
            title="Pilihan Dewan Redaksi LIMENA"
            description="Karya nonfiksi, sastra, dan referensi strategis pilihan yang hadir dalam edisi cetak serta digital."
            actionLabel="Lihat Semua Katalog"
            actionTo="/buku"
            accent="pustaka"
          />

          {isLoading && <LoadingState label="Memuat buku unggulan..." />}
          {isError && (
            <ErrorState
              message={
                error instanceof Error ? error.message : 'Gagal memuat katalog.'
              }
              onRetry={() => refetch()}
            />
          )}
          {data && (
            <BookGrid
              books={data.featuredBooks}
              columns={4}
              onAddToCart={handleAddBookToCart}
            />
          )}
        </div>
      </section>

      {/* 3. Kategori Buku (Strictly 8 Canonical Categories) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
        <SectionHeading
          eyebrow="Delapan Kategori Utama"
          title="Jelajahi Berdasarkan Minat Bacaan"
          description="Katalog LIMENA dikurasi secara terstruktur ke dalam delapan bidang pengetahuan dan sastra."
          actionLabel="Telusuri Katalog"
          actionTo="/buku"
        />

        {data?.categories && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.categories.map((cat) => (
              <CategoryCard
                key={cat.slug}
                name={cat.name}
                description={cat.description}
                count={cat.bookCount}
                to={`/buku?category=${encodeURIComponent(cat.name)}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. Profil Limena Pustaka & Profil Limena Karya */}
      <section className="border-y border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Dua Imprint Terpadu"
            title="Satu Ekosistem, Dua Jalur Penerbitan"
            description="Setiap naskah ditangani secara tepat sesuai kebutuhan—baik melalui jalur kurasi penerbit utama maupun pendampingan jasa penerbitan profesional."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            <div className="rounded-lg border border-slate-200 bg-[#F8F9FA] p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold tracking-wider uppercase text-[#1D4ED8]">
                  <span>Imprint 01 · Penerbit Utama</span>
                  <BookOpen className="h-4 w-4" />
                </div>
                <h3 className="font-display text-3xl font-medium text-[#132A3E]">
                  Limena Pustaka
                </h3>
                <p className="text-sm font-medium italic text-[#1D4ED8]">
                  &ldquo;Setiap gagasan punya ruang untuk tumbuh.&rdquo;
                </p>
                <p className="font-editorial text-base text-slate-600 leading-relaxed">
                  Menerbitkan karya pilihan berdasarkan kurasi editorial ketat,
                  orisinalitas pemikiran, dan relevansi pembaca. Naskah yang
                  memenuhi standar Grade A diterbitkan penuh oleh penerbit
                  dengan skema royalti adil dan transparan.
                </p>
                <ul className="space-y-2 text-sm text-slate-700 pt-2 border-t border-slate-200">
                  <li>
                    <strong className="text-[#1D4ED8]">Kurasi Terbuka:</strong>{' '}
                    Laporan penilaian jelas pada skala Grade A, B, C, dan D.
                  </li>
                  <li>
                    <strong className="text-[#1D4ED8]">Perlindungan Penulis:</strong>{' '}
                    Naskah Grade B tidak pernah otomatis dikonversi ke layanan
                    berbayar tanpa persetujuan eksplisit.
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button variant="pustaka" asChild>
                  <Link to="/pustaka">
                    Profil Limena Pustaka
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/program-penulis">Program Penulis</Link>
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#F8F9FA] p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold tracking-wider uppercase text-[#0D8A6A]">
                  <span>Imprint 02 · Layanan Profesional</span>
                  <Layers className="h-4 w-4" />
                </div>
                <h3 className="font-display text-3xl font-medium text-[#132A3E]">
                  Limena Karya
                </h3>
                <p className="text-sm font-medium italic text-[#0D8A6A]">
                  Pendampingan editorial, desain, ISBN, hingga percetakan.
                </p>
                <p className="font-editorial text-base text-slate-600 leading-relaxed">
                  Jasa pengembangan naskah dan produksi buku profesional untuk
                  penulis mandiri, akademisi, dan korporasi—mulai dari
                  ghostwriting, penyuntingan, desain sampul, tata letak, paket
                  penerbitan, percetakan, hingga konsultasi penerbitan.
                </p>
                <ul className="space-y-2 text-sm text-slate-700 pt-2 border-t border-slate-200">
                  <li>
                    <strong className="text-[#0D8A6A]">Quotation Transparan:</strong>{' '}
                    Penawaran harga resmi, kontrak kerja, dan invoice terukur.
                  </li>
                  <li>
                    <strong className="text-[#0D8A6A]">Pantau Produksi:</strong>{' '}
                    Progres penyuntingan hingga cetak terpantau langsung di
                    portal pelanggan.
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button variant="karya" asChild>
                  <Link to="/layanan">
                    Lihat 8 Layanan Karya
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/karya">Alur Layanan</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Buku Terbaru */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
        <SectionHeading
          eyebrow="Terbitan Terbaru"
          title="Rilisan Mutakhir dari Meja Redaksi"
          description="Judul-judul terbaru dari kedua imprint yang baru saja memasuki toko buku resmi LIMENA."
          actionLabel="Semua Terbitan Terbaru"
          actionTo="/buku?sort=newest"
        />

        {data?.newestBooks && (
          <BookGrid
            books={data.newestBooks}
            columns={4}
            onAddToCart={handleAddBookToCart}
          />
        )}
      </section>

      {/* 6. Layanan Unggulan */}
      <section className="border-y border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Limena Karya · Jasa Penerbitan"
            title="Delapan Layanan Unggulan Pengembangan & Produksi Buku"
            description="Pilih layanan satuan atau paket terpadu sesuai kebutuhan naskah perorangan maupun institusi."
            actionLabel="Buka Halaman Layanan"
            actionTo="/layanan"
            accent="karya"
          />

          {data?.services && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.services.map((svc, idx) => (
                <ServiceCard
                  key={svc.id}
                  index={idx}
                  name={svc.name}
                  category={svc.category}
                  summary={svc.summary}
                  basePriceIdr={svc.basePriceIdr}
                  estimatedDays={svc.estimatedDays}
                  actionLabel="Detail Layanan"
                  onSelect={() => navigate(`/layanan/${svc.slug}`)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Alur Menerbitkan Buku */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
        <SectionHeading
          eyebrow="Alur Penerbitan"
          title="Bagaimana Naskah Anda Menjadi Buku Bermutu"
          description="Empat tahapan kerja terstandar PT Lintas Menara Nalar yang menjaga mutu isi maupun ketepatan jadwal cetak."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PUBLISHING_FLOW.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-slate-200 bg-white p-6 space-y-3"
            >
              <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                TAHAP {item.step}
              </span>
              <h3 className="font-display text-xl font-medium text-[#132A3E]">
                {item.title}
              </h3>
              <p className="font-editorial text-sm text-slate-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Artikel Terbaru */}
      <section className="border-t border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Jurnal & Esai Redaksi"
            title="Artikel Terbaru Seputar Dunia Perbukuan"
            description="Catatan editorial, panduan penulisan, dan pemikiran di balik kerajinan menerbitkan buku."
            actionLabel="Semua Artikel"
            actionTo="/artikel"
          />

          {data?.latestArticles && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.latestArticles.map((art) => (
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
                      : 'Terbaru'
                  }
                  to={`/artikel/${art.slug}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9. CTA Pengajuan Naskah & CTA Konsultasi */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-lg bg-[#132A3E] text-white p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#E8A317]">
                <PenTool className="h-4 w-4" />
                <span>CTA Pengajuan Naskah</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-white leading-tight">
                Punya naskah siap terbit untuk Limena Pustaka?
              </h2>
              <p className="font-editorial text-sm sm:text-base text-slate-200 leading-relaxed">
                Kirimkan sinopsis, daftar isi, dan manuskrip Anda melalui Portal
                Penulis. Dewan redaksi kami meninjau setiap karya dengan laporan
                evaluasi terbuka.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="pustaka" size="lg" asChild>
                <Link to="/penulis">
                  Ajukan Naskah Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                asChild
              >
                <Link to="/program-penulis">Pelajari Syarat Kurasi</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#0D8A6A]">
                <MessageSquare className="h-4 w-4" />
                <span>CTA Konsultasi Penerbitan</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-[#132A3E] leading-tight">
                Butuh pendampingan penulisan, desain, atau cetak buku?
              </h2>
              <p className="font-editorial text-sm sm:text-base text-slate-600 leading-relaxed">
                Diskusikan rencana buku perorangan maupun terbitan institusi
                bersama editor senior Limena Karya untuk memperoleh estimasi
                jadwal serta penawaran resmi.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="karya" size="lg" asChild>
                <Link to="/layanan/konsultasi-penerbitan">
                  Jadwalkan Konsultasi
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/kontak">Hubungi Tim Redaksi</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Newsletter Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-lg border border-slate-200 bg-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#1D4ED8]">
              <Mail className="h-4 w-4" />
              <span>Buletin Redaksi LIMENA</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#132A3E]">
              Kabar buku baru, panggilan naskah, dan esai pilihan.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dikirim berkala sebulan dua kali tanpa spam. Dapatkan info
              terbitan perdana dan agenda diskusi penulis PT Lintas Menara Nalar.
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribedMessage ? (
              <div className="rounded-md border border-[#0D8A6A]/40 bg-[#0D8A6A]/10 p-5 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#0D8A6A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#132A3E]">
                    Langganan Newsletter Aktif
                  </p>
                  <p className="text-sm text-slate-700 mt-0.5">
                    {subscribedMessage}
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3"
              >
                <div className="sm:col-span-4">
                  <Input
                    type="text"
                    aria-label="Nama Anda (opsional)"
                    placeholder="Nama Anda (opsional)"
                    value={newsletterName}
                    onChange={(e) => setNewsletterName(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-5">
                  <Input
                    type="email"
                    required
                    aria-label="Alamat email newsletter"
                    placeholder="nama@email.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Button
                    type="submit"
                    variant="pustaka"
                    className="w-full"
                    disabled={submittingNewsletter}
                  >
                    {submittingNewsletter ? 'Mengirim...' : 'Langganan'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
