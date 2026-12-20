import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Bell,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  CreditCard,
  FileText,
  Layers,
  Package,
  Printer,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import heroAtelierImg from '../assets/images/hero_limena_atelier_1797762632483.jpg';
import coverPustaka1 from '../assets/images/cover_pustaka_1_1797762634146.jpg';
import coverPustaka2 from '../assets/images/cover_pustaka_2_1797762632909.jpg';
import coverPustaka3 from '../assets/images/cover_pustaka_3_1797762634392.jpg';
import karyaCraftImg from '../assets/images/karya_craft_studio_1797762634061.jpg';
import {
  LIMENA_BREAKPOINTS,
  LIMENA_COLORS,
  LIMENA_RADII,
  LIMENA_SPACING,
  LIMENA_TYPOGRAPHY,
} from '../design-system/tokens';
import { formatIdr } from '../lib/domain';
import { cn } from '../lib/utils';
import { Breadcrumb } from '../components/ui/breadcrumb';
import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  SelectInput,
  Textarea,
} from '../components/ui/primitives';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  ArticleCard,
  AuthorCard,
  BookGrid,
  CategoryCard,
  DashboardHeader,
  DashboardSidebar,
  DataTable,
  EmptyState,
  ErrorState,
  FileUploader,
  FilterPanel,
  FormField,
  HeroSection,
  LoadingState,
  Pagination,
  SearchBar,
  SectionHeading,
  ServiceCard,
  StatusBadge,
  type BookCardData,
  type DataTableColumn,
  type SidebarNavItem,
} from '../components/ds';

interface SampleManuscriptRow {
  id: string;
  title: string;
  author: string;
  imprint: 'Limena Pustaka' | 'Limena Karya';
  words: number;
  status: string;
}

const SAMPLE_BOOKS: BookCardData[] = [
  {
    id: 1,
    slug: 'arsitektur-nalar-kota-tropis',
    title: 'Arsitektur Nalar Kota Tropis',
    imprint: 'PUSTAKA',
    authorName: 'Dr. Raka Prawira',
    category: 'Arsitektur & Kota',
    priceIdr: 148000,
    stock: 42,
    coverUrl: coverPustaka1,
  },
  {
    id: 2,
    slug: 'seni-sunting-manuskrip-ilmiah',
    title: 'Seni Sunting Manuskrip Ilmiah',
    imprint: 'PUSTAKA',
    authorName: 'Nadia Kusuma, M.Hum.',
    category: 'Metodologi & Editorial',
    priceIdr: 124000,
    stock: 19,
    coverUrl: coverPustaka2,
  },
  {
    id: 3,
    slug: 'ekonomi-pengetahuan-nusantara',
    title: 'Ekonomi Pengetahuan Nusantara',
    imprint: 'PUSTAKA',
    authorName: 'Bramantyo Wibowo',
    category: 'Sosial & Kebijakan',
    priceIdr: 165000,
    stock: 28,
    coverUrl: coverPustaka3,
  },
  {
    id: 4,
    slug: 'panduan-tipografi-buku-modern',
    title: 'Panduan Tipografi Buku Modern',
    imprint: 'KARYA',
    authorName: 'Studio Limena Karya',
    category: 'Desain & Produksi',
    priceIdr: 135000,
    stock: 15,
    coverUrl: karyaCraftImg,
  },
  {
    id: 5,
    slug: 'riset-sejarah-maritim-timur',
    title: 'Riset Sejarah Maritim Timur',
    imprint: 'PUSTAKA',
    authorName: 'Prof. Ratna Sari',
    category: 'Sejarah & Budaya',
    priceIdr: 172000,
    stock: 8,
    coverUrl: coverPustaka1,
  },
  {
    id: 6,
    slug: 'atlas-literasi-daerah',
    title: 'Atlas Literasi Daerah',
    imprint: 'KARYA',
    authorName: 'Tim Riset Lintas Nalar',
    category: 'Sosial & Kebijakan',
    priceIdr: 118000,
    stock: 0,
    coverUrl: coverPustaka2,
  },
];

const SAMPLE_CATEGORIES = [
  {
    name: 'Arsitektur & Kota',
    description: 'Kajian tata ruang tropis, warisan urban, dan desain lingkungan.',
    count: 14,
  },
  {
    name: 'Metodologi & Editorial',
    description: 'Panduan penulisan ilmiah, penyuntingan substantif, dan gaya selingkung.',
    count: 19,
  },
  {
    name: 'Sosial & Kebijakan',
    description: 'Esai kebijakan publik, sejarah ekonomi, dan masyarakat sipil.',
    count: 23,
  },
  {
    name: 'Desain & Produksi',
    description: 'Tipografi buku cetak, tata letak editorial, dan standar percetakan.',
    count: 11,
  },
];

const SAMPLE_TABLE_ROWS: SampleManuscriptRow[] = [
  {
    id: 'MS-2026-014',
    title: 'Jejak Ekologi Lahan Basah Kalimantan',
    author: 'Dr. Hendra Wijaya',
    imprint: 'Limena Pustaka',
    words: 54200,
    status: 'GRADED_A',
  },
  {
    id: 'MS-2026-019',
    title: 'Memori Kolektif Pelabuhan Sunda Kelapa',
    author: 'Siti Rahmawati',
    imprint: 'Limena Pustaka',
    words: 41800,
    status: 'IN_REVIEW',
  },
  {
    id: 'MS-2026-022',
    title: 'Biografi Perusahaan Manufaktur Nasional',
    author: 'PT Nusantara Mandiri',
    imprint: 'Limena Karya',
    words: 36500,
    status: 'GRADED_B_OFFERED',
  },
  {
    id: 'MS-2026-025',
    title: 'Kompendium Hukum Kontrak Digital',
    author: 'Arman Pratama, S.H.',
    imprint: 'Limena Pustaka',
    words: 62100,
    status: 'REVISION_REQUESTED',
  },
];

const STATUS_BADGE_SHOWCASE = [
  'SUBMITTED',
  'IN_REVIEW',
  'GRADED_A',
  'GRADED_B_OFFERED',
  'REVISION_REQUESTED',
  'REJECTED',
  'PAID',
  'PRINTING',
  'PUBLISHED',
];

export function DesignSystemPage() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [dropdownChoice, setDropdownChoice] = useState('Urutkan: Kurasi Terbaru');
  const [dialogOpen, setDialogOpen] = useState(false);

  // Interactive Form & FileUploader demo state
  const [demoTitle, setDemoTitle] = useState('Nalar Ruang Publik Nusantara');
  const [demoImprint, setDemoImprint] = useState('PUSTAKA');
  const [demoNotes, setDemoNotes] = useState(
    'Naskah monograf hasil riset lapangan 18 bulan mengenai ruang publik kota menengah.',
  );
  const [showFormErrors, setShowFormErrors] = useState(false);
  const [demoFile, setDemoFile] = useState<{ name: string; size: number } | null>({
    name: 'naskah-final-bab-1-6.docx',
    size: 2480120,
  });

  // Interactive Catalog Search + Filter + Pagination demo state
  const [searchQuery, setSearchQuery] = useState('');
  const [imprintTab, setImprintTab] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  const filteredBooks = useMemo(() => {
    return SAMPLE_BOOKS.filter((book) => {
      const matchImprint = imprintTab === 'ALL' || book.imprint === imprintTab;
      const matchCategory =
        categoryFilter === 'ALL' || book.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.authorName.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q);
      return matchImprint && matchCategory && matchQuery;
    });
  }, [imprintTab, categoryFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleBooks = filteredBooks.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  // Interactive DataTable state view switcher
  const [tableViewState, setTableViewState] = useState<
    'populated' | 'loading' | 'empty' | 'error'
  >('populated');

  // Interactive 4 Layout inspector
  const [layoutPreview, setLayoutPreview] = useState<
    'public' | 'admin' | 'author' | 'customer'
  >('public');
  const [previewNavId, setPreviewNavId] = useState('curation');
  const [previewSidebarOpen, setPreviewSidebarOpen] = useState(false);

  const tableColumns: Array<DataTableColumn<SampleManuscriptRow>> = [
    {
      key: 'id',
      header: 'Kode',
      sortValue: (row) => row.id,
      render: (row) => (
        <span className="font-mono text-xs text-slate-600">{row.id}</span>
      ),
    },
    {
      key: 'title',
      header: 'Judul Manuskrip',
      sortValue: (row) => row.title,
      render: (row) => (
        <div>
          <p className="font-medium text-[#132A3E]">{row.title}</p>
          <p className="text-xs text-slate-500">{row.author}</p>
        </div>
      ),
    },
    {
      key: 'imprint',
      header: 'Imprint',
      sortValue: (row) => row.imprint,
      render: (row) => (
        <span
          className={cn(
            'text-xs font-semibold',
            row.imprint === 'Limena Karya' ? 'text-[#0D8A6A]' : 'text-[#1D4ED8]',
          )}
        >
          {row.imprint}
        </span>
      ),
    },
    {
      key: 'words',
      header: 'Panjang Kata',
      align: 'right',
      sortValue: (row) => row.words,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums">
          {row.words.toLocaleString('id-ID')} kata
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const handleCopyHex = (hex: string, name: string) => {
    setCopiedHex(hex);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    toast.success(`Warna ${name} (${hex}) disalin ke clipboard`);
    setTimeout(() => setCopiedHex(null), 1600);
  };

  const layoutSidebarItems: Record<'admin' | 'author' | 'customer', SidebarNavItem[]> = {
    admin: [
      { id: 'curation', label: 'Kurasi Pustaka', icon: <BookOpen className="h-4 w-4" />, badge: 8 },
      { id: 'karya', label: 'Layanan Karya', icon: <Briefcase className="h-4 w-4" />, badge: 5 },
      { id: 'payments', label: 'Invoice & Bayar', icon: <CreditCard className="h-4 w-4" /> },
      { id: 'production', label: 'Produksi Buku', icon: <Printer className="h-4 w-4" /> },
      { id: 'catalog', label: 'Katalog & Royalti', icon: <Layers className="h-4 w-4" /> },
    ],
    author: [
      { id: 'manuscripts', label: 'Naskah & Kurasi', icon: <FileText className="h-4 w-4" />, badge: 2 },
      { id: 'production', label: 'Progres Produksi', icon: <Printer className="h-4 w-4" /> },
      { id: 'royalties', label: 'Penjualan & Royalti', icon: <TrendingUp className="h-4 w-4" /> },
    ],
    customer: [
      { id: 'services', label: 'Layanan Limena Karya', icon: <Briefcase className="h-4 w-4" /> },
      { id: 'invoices', label: 'Invoice & Pembayaran', icon: <CreditCard className="h-4 w-4" />, badge: 1 },
      { id: 'orders', label: 'Pesanan Toko Buku', icon: <Package className="h-4 w-4" /> },
    ],
  };

  return (
    <div className="bg-[#F8F9FA]">
      {/* Architectural Header */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-6">
          <Breadcrumb
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Design System & UI Kit' },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#1D4ED8]">
                Growth Editorial Refined · PT Lintas Menara Nalar
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight leading-[1.12] text-[#132A3E]">
                Sistem Desain &amp; Pustaka Komponen LIMENA
              </h1>
              <p className="font-editorial text-base text-slate-600 leading-relaxed max-w-2xl">
                Dokumentasi hidup seluruh token warna, skala tipografi, kontrol
                antarmuka, 24 komponen reusable, dan 4 arsitektur layout untuk
                menjaga konsistensi editorial antara{' '}
                <strong className="text-[#1D4ED8]">Limena Pustaka</strong> dan{' '}
                <strong className="text-[#0D8A6A]">Limena Karya</strong>.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2">
              <Button variant="pustaka" size="sm" asChild>
                <Link to="/pustaka">Lihat Limena Pustaka</Link>
              </Button>
              <Button variant="karya" size="sm" asChild>
                <Link to="/karya">Lihat Limena Karya</Link>
              </Button>
            </div>
          </div>

          <nav
            aria-label="Navigasi bagian design system"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-slate-200 text-xs font-medium text-slate-600"
          >
            <a href="#tokens" className="hover:text-[#132A3E] py-1">
              01. Token &amp; Tipografi
            </a>
            <a href="#primitives" className="hover:text-[#132A3E] py-1">
              02. Primitif &amp; Form
            </a>
            <a href="#editorial-catalog" className="hover:text-[#132A3E] py-1">
              03. Editorial &amp; Katalog
            </a>
            <a href="#dashboard-states" className="hover:text-[#132A3E] py-1">
              04. DataTable &amp; State Views
            </a>
            <a href="#layouts" className="hover:text-[#132A3E] py-1">
              05. Empat Layout Portal
            </a>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-20">
        {/* SECTION 01: TOKENS */}
        <section id="tokens" className="space-y-10 scroll-mt-20">
          <SectionHeading
            eyebrow="01 · Fondasi Visual"
            title="Palet Warna, Tipografi, Spasi, Radius & Grid"
            description="Klik kartu warna untuk menyalin kode hex. Seluruh skala tipografi menggabungkan Newsreader, Literata, Plus Jakarta Sans, dan IBM Plex Mono."
            accent="pustaka"
          />

          {/* Color Palette */}
          <div className="space-y-4">
            <h3 className="font-display text-xl font-medium text-[#132A3E]">
              Color Tokens (Klik untuk salin Hex)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {LIMENA_COLORS.map((color) => (
                <button
                  key={color.token}
                  type="button"
                  onClick={() => handleCopyHex(color.hex, color.name)}
                  className="text-left rounded-lg border border-slate-200 bg-white overflow-hidden transition-colors hover:border-slate-300 cursor-pointer"
                >
                  <div
                    className="h-20 w-full border-b border-slate-200/70 flex items-end justify-end p-2.5"
                    style={{ backgroundColor: color.hex }}
                  >
                    <span className="inline-flex items-center gap-1 rounded bg-white/90 px-2 py-0.5 font-mono text-[11px] font-medium text-[#132A3E]">
                      {copiedHex === color.hex ? (
                        <>
                          <Check className="h-3 w-3 text-[#0D8A6A]" />
                          Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-slate-500" />
                          {color.hex}
                        </>
                      )}
                    </span>
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="text-sm font-semibold text-[#132A3E]">
                      {color.name}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {color.token}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {color.role}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Typography Scale */}
          <div className="space-y-4">
            <h3 className="font-display text-xl font-medium text-[#132A3E]">
              Typography Scale
            </h3>
            <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
              {LIMENA_TYPOGRAPHY.map((item) => (
                <div
                  key={item.name}
                  className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="lg:col-span-4 space-y-1">
                    <p className="text-sm font-semibold text-[#132A3E]">
                      {item.name}
                    </p>
                    <p className="font-mono text-xs text-slate-500">
                      {item.family} · {item.spec}
                    </p>
                  </div>
                  <div className="lg:col-span-8">
                    <p className={item.className}>{item.sample}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Spacing, Radius, Shadows & Breakpoints */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Spacing System</CardTitle>
                <CardDescription>
                  Ritme kelipatan 4px/8px untuk keteraturan ruang baca.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {LIMENA_SPACING.map((sp) => (
                  <div key={sp.token} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-medium text-[#132A3E]">
                        {sp.token}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {sp.px} ({sp.rem})
                      </span>
                    </div>
                    <div className="h-2 rounded bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8]/80 rounded"
                        style={{ width: sp.px }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">{sp.usage}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Border Radius &amp; Shadow</CardTitle>
                <CardDescription>
                  Sudut editorial terkendali dan bayangan halus non-neon.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {LIMENA_RADII.map((r) => (
                    <div
                      key={r.token}
                      className="border border-slate-200 bg-[#F8F9FA] p-3"
                      style={{ borderRadius: r.value }}
                    >
                      <p className="font-mono text-xs font-medium text-[#132A3E]">
                        {r.token} · {r.value}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {r.usage}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-[0_1px_2px_rgba(19,42,62,0.04)] text-xs">
                    <strong className="text-[#132A3E]">shadow-editorial-xs</strong>{' '}
                    — Kontainer form &amp; panel data
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(19,42,62,0.05),0_8px_24px_-12px_rgba(19,42,62,0.08)] text-xs">
                    <strong className="text-[#132A3E]">
                      shadow-editorial-card
                    </strong>{' '}
                    — Hover kartu katalog buku
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Grid &amp; Responsive Breakpoints</CardTitle>
                <CardDescription>
                  Container <code className="font-mono">max-w-7xl</code> (1280px)
                  dengan adaptasi 1–4 kolom.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {LIMENA_BREAKPOINTS.map((bp) => (
                  <div
                    key={bp.name}
                    className="rounded-md border border-slate-200 bg-[#F8F9FA] p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#132A3E]">
                        {bp.name} ({bp.key})
                      </span>
                      <span className="font-mono text-slate-500">{bp.range}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {bp.layout}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* SECTION 02: PRIMITIVES & FORMS */}
        <section id="primitives" className="space-y-10 scroll-mt-20">
          <SectionHeading
            eyebrow="02 · Kontrol Antarmuka"
            title="Buttons, Tabs, Dropdown, Dialog, Toast, StatusBadge & Form"
            description="Seluruh kontrol dirancang responsif dengan fokus aksesibilitas keyboard, kontras tinggi, dan umpan balik yang jelas."
            accent="navy"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Button Variants & Sizes */}
            <Card>
              <CardHeader>
                <CardTitle>Button Variants &amp; Sizes</CardTitle>
                <CardDescription>
                  Tujuh varian kontekstual termasuk identitas Pustaka dan Karya.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    onClick={() => toast.info('Aksi Primary Navy dijalankan')}
                  >
                    Default Navy
                  </Button>
                  <Button
                    variant="pustaka"
                    onClick={() =>
                      toast.info('Aksi Limena Pustaka (#1D4ED8) dijalankan')
                    }
                  >
                    Limena Pustaka
                  </Button>
                  <Button
                    variant="karya"
                    onClick={() =>
                      toast.success('Aksi Limena Karya (#0D8A6A) dijalankan')
                    }
                  >
                    Limena Karya
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => toast('Aksi sekunder Outline dipilih')}
                  >
                    Outline
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => toast('Aksi Ghost dipilih')}
                  >
                    Ghost
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() =>
                      toast.error('Simulasi tombol destruktif ditekan')
                    }
                  >
                    Destructive
                  </Button>
                  <Button
                    variant="link"
                    onClick={() => toast('Tautan editorial diklik')}
                  >
                    Tautan Editorial
                  </Button>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                  <Button size="sm" variant="outline">
                    Small (sm)
                  </Button>
                  <Button size="default" variant="outline">
                    Default (md)
                  </Button>
                  <Button size="lg" variant="outline">
                    Large (lg)
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label="Notifikasi"
                    onClick={() => toast.info('Tidak ada notifikasi baru')}
                  >
                    <Bell className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Interactive Modal, Dropdown & Toast */}
            <Card>
              <CardHeader>
                <CardTitle>Modal Dialog, DropdownMenu &amp; Toast</CardTitle>
                <CardDescription>
                  Interaksi overlay berbasis Radix Dialog dan menu keyboard-friendly.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="pustaka">Buka Modal Kurasi</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Ringkasan Keputusan Redaksi</DialogTitle>
                        <DialogDescription>
                          Contoh modal konfirmasi standar untuk keputusan editorial
                          atau persetujuan quotation layanan Limena Karya.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="rounded-md border border-slate-200 bg-[#F8F9FA] p-4 text-sm text-slate-700 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Nomor Manuskrip</span>
                          <span className="font-mono font-medium text-[#132A3E]">
                            MS-2026-014
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Rekomendasi</span>
                          <StatusBadge status="GRADED_A" />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setDialogOpen(false)}
                        >
                          Batal
                        </Button>
                        <Button
                          variant="pustaka"
                          onClick={() => {
                            setDialogOpen(false);
                            toast.success('Keputusan editorial berhasil dikonfirmasi');
                          }}
                        >
                          Setujui Penerbitan
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <DropdownMenu>
                    <DropdownMenuTrigger>{dropdownChoice}</DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Urutan Katalog</DropdownMenuLabel>
                      <DropdownMenuItem
                        onSelect={() => {
                          setDropdownChoice('Urutkan: Kurasi Terbaru');
                          toast.info('Urutan diubah ke Kurasi Terbaru');
                        }}
                      >
                        Kurasi Terbaru
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => {
                          setDropdownChoice('Urutkan: Harga Terendah');
                          toast.info('Urutan diubah ke Harga Terendah');
                        }}
                      >
                        Harga Terendah
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        destructive
                        onSelect={() => {
                          setDropdownChoice('Urutkan: Kurasi Terbaru');
                          toast('Pengurutan dikembalikan ke default');
                        }}
                      >
                        Reset Pengurutan
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-semibold text-slate-500">
                    Uji Toast Notification
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="karya"
                      onClick={() =>
                        toast.success('Naskah dan metadata file tersimpan.')
                      }
                    >
                      Toast Sukses
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast.info('Quotation #QT-2026-09 telah dikirim ke klien.')
                      }
                    >
                      Toast Info
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast.error('Berkas melebihi batas ukuran 10 MB.')
                      }
                    >
                      Toast Error
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs & Status Badges */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Navigation Tabs (Segmented &amp; Underline)</CardTitle>
                <CardDescription>
                  Dua gaya tab: segmented untuk filter ringkas dan underline untuk
                  navigasi sub-halaman portal.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs defaultValue="ringkasan">
                  <TabsList variant="segmented">
                    <TabsTrigger value="ringkasan">Ringkasan</TabsTrigger>
                    <TabsTrigger value="riwayat">Riwayat Revisi</TabsTrigger>
                    <TabsTrigger value="royalti">Royalti</TabsTrigger>
                  </TabsList>
                  <TabsContent value="ringkasan">
                    <p className="text-sm text-slate-600">
                      Panel tab segmented menampilkan ringkasan naskah yang sedang
                      berjalan di redaksi Limena Pustaka.
                    </p>
                  </TabsContent>
                  <TabsContent value="riwayat">
                    <p className="text-sm text-slate-600">
                      Catatan versi naskah v1.0 hingga v2.1 beserta komentar editor
                      tercatat kronologis.
                    </p>
                  </TabsContent>
                  <TabsContent value="royalti">
                    <p className="text-sm text-slate-600">
                      Laporan royalti triwulanan dihitung otomatis dari transaksi
                      terverifikasi.
                    </p>
                  </TabsContent>
                </Tabs>

                <div className="pt-2 border-t border-slate-100">
                  <Tabs defaultValue="editorial">
                    <TabsList variant="underline">
                      <TabsTrigger value="editorial" variant="underline">
                        Editorial
                      </TabsTrigger>
                      <TabsTrigger value="produksi" variant="underline">
                        Produksi
                      </TabsTrigger>
                      <TabsTrigger value="distribusi" variant="underline">
                        Distribusi
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="editorial">
                      <p className="text-sm text-slate-600">
                        Tab underline cocok untuk halaman detail buku atau profil
                        penulis berdensitas teks tinggi.
                      </p>
                    </TabsContent>
                    <TabsContent value="produksi">
                      <p className="text-sm text-slate-600">
                        Tahapan tata letak, desain sampul, koreksi cetak biru, dan
                        registrasi ISBN.
                      </p>
                    </TabsContent>
                    <TabsContent value="distribusi">
                      <p className="text-sm text-slate-600">
                        Ketersediaan buku di Toko Buku LIMENA dan kanal mitra.
                      </p>
                    </TabsContent>
                  </Tabs>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>StatusBadge</CardTitle>
                <CardDescription>
                  Pemetaan status editorial, produksi, dan pembayaran tanpa
                  penggunaan pill generik berlebihan.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2.5">
                {STATUS_BADGE_SHOWCASE.map((st) => (
                  <StatusBadge key={st} status={st} />
                ))}
              </CardContent>
              <CardFooter className="text-xs text-slate-500">
                <span>
                  Ikon semantik memastikan makna status terbaca tanpa bergantung
                  pada warna semata.
                </span>
              </CardFooter>
            </Card>
          </div>

          {/* FormField & FileUploader */}
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle>FormField, Input, SelectInput, Textarea &amp; FileUploader</CardTitle>
                  <CardDescription>
                    Borang disusun lapang dengan validasi inline, petunjuk singkat,
                    serta komponen unggah dokumen.
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowFormErrors((prev) => !prev)}
                >
                  {showFormErrors ? 'Sembunyikan Simulasi Error' : 'Simulasikan Error Validasi'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!demoTitle.trim()) {
                    setShowFormErrors(true);
                    toast.error('Judul naskah wajib diisi.');
                    return;
                  }
                  toast.success(`Contoh formulir "${demoTitle}" divalidasi.`);
                }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <div className="space-y-4">
                  <FormField
                    label="Judul Naskah"
                    htmlFor="ds-title"
                    required
                    error={
                      showFormErrors
                        ? 'Judul naskah minimal terdiri atas 5 karakter.'
                        : undefined
                    }
                    hint={
                      showFormErrors
                        ? undefined
                        : 'Gunakan judul kerja yang merepresentasikan isi buku.'
                    }
                  >
                    <Input
                      id="ds-title"
                      aria-invalid={showFormErrors}
                      value={demoTitle}
                      onChange={(e) => setDemoTitle(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Jalur Imprint" htmlFor="ds-imprint" required>
                    <SelectInput
                      id="ds-imprint"
                      value={demoImprint}
                      onChange={(e) => setDemoImprint(e.target.value)}
                    >
                      <option value="PUSTAKA">
                        Limena Pustaka (Kurasi Editorial)
                      </option>
                      <option value="KARYA">
                        Limena Karya (Layanan Profesional)
                      </option>
                    </SelectInput>
                  </FormField>

                  <FormField label="Ringkasan Editorial" htmlFor="ds-notes">
                    <Textarea
                      id="ds-notes"
                      value={demoNotes}
                      onChange={(e) => setDemoNotes(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="flex flex-col justify-between gap-4">
                  <FileUploader
                    label="Berkas Naskah (FileUploader)"
                    fileName={demoFile?.name}
                    fileSizeBytes={demoFile?.size}
                    onFileSelect={(file) => {
                      setDemoFile({ name: file.name, size: file.size });
                      toast.success(`Berkas ${file.name} dipilih.`);
                    }}
                    onClear={() => {
                      setDemoFile(null);
                      toast('Berkas dihapus dari pratinjau unggahan.');
                    }}
                  />

                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setDemoTitle('Nalar Ruang Publik Nusantara');
                        setShowFormErrors(false);
                        setDemoFile({
                          name: 'naskah-final-bab-1-6.docx',
                          size: 2480120,
                        });
                      }}
                    >
                      Pulihkan Nilai Contoh
                    </Button>
                    <Button type="submit" variant="pustaka">
                      Uji Validasi Borang
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>

        {/* SECTION 03: EDITORIAL & CATALOG COMPONENTS */}
        <section id="editorial-catalog" className="space-y-12 scroll-mt-20">
          <SectionHeading
            eyebrow="03 · Komponen Editorial & Katalog"
            title="HeroSection, SearchBar, FilterPanel, Kartu & Pagination"
            description="Komponen domain penerbitan buku yang menjaga keterbacaan tipografi serif dan hierarki harga/stok yang jernih."
            accent="karya"
          />

          {/* HeroSection Specimen */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Komponen: HeroSection
            </p>
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <HeroSection
                eyebrow="Imprint Kurasi · Limena Pustaka"
                title="Setiap gagasan punya ruang untuk tumbuh."
                description="Penerbitan berbasis seleksi kualitas gagasan, ketajaman penyuntingan substantif, serta pendampingan produksi buku hingga distribusi nasional."
                primaryAction={{
                  label: 'Ajukan Naskah',
                  onClick: () => toast.info('Aksi primer HeroSection diklik'),
                }}
                secondaryAction={{
                  label: 'Pelajari Pedoman',
                  onClick: () => toast('Aksi sekunder HeroSection diklik'),
                }}
                metrics={[
                  { value: '120+', label: 'Judul Terbit' },
                  { value: '14 Hari', label: 'Kurasi Awal' },
                  { value: 'ISBN', label: 'Terdaftar Resmi' },
                ]}
                imageSrc={heroAtelierImg}
                imageAlt="Ruang kerja redaksi dan rak buku Limena Pustaka"
                accent="pustaka"
              />
            </div>
          </div>

          {/* Interactive Search, CategoryCard, FilterPanel, BookGrid & Pagination */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SAMPLE_CATEGORIES.map((cat) => (
                <CategoryCard
                  key={cat.name}
                  name={cat.name}
                  description={cat.description}
                  count={cat.count}
                  active={categoryFilter === cat.name}
                  onClick={() => {
                    setCategoryFilter((prev) =>
                      prev === cat.name ? 'ALL' : cat.name,
                    );
                    setCurrentPage(1);
                  }}
                />
              ))}
            </div>

            <div className="space-y-4">
              <SearchBar
                value={searchQuery}
                onChange={(val) => {
                  setSearchQuery(val);
                  setCurrentPage(1);
                }}
                placeholder="Cari contoh buku berdasarkan judul, penulis, atau kategori..."
              />

              <FilterPanel
                tabs={[
                  { value: 'ALL', label: 'Semua Imprint' },
                  { value: 'PUSTAKA', label: 'Limena Pustaka' },
                  { value: 'KARYA', label: 'Limena Karya' },
                ]}
                activeTab={imprintTab}
                onTabChange={(val) => {
                  setImprintTab(val);
                  setCurrentPage(1);
                }}
                selectLabel="Filter Kategori"
                selectValue={categoryFilter}
                selectOptions={[
                  { value: 'ALL', label: 'Semua Kategori' },
                  ...SAMPLE_CATEGORIES.map((c) => ({
                    value: c.name,
                    label: c.name,
                  })),
                ]}
                onSelectChange={(val) => {
                  setCategoryFilter(val);
                  setCurrentPage(1);
                }}
                onReset={() => {
                  setSearchQuery('');
                  setImprintTab('ALL');
                  setCategoryFilter('ALL');
                  setCurrentPage(1);
                }}
              />
            </div>

            {visibleBooks.length > 0 ? (
              <BookGrid
                books={visibleBooks}
                columns={4}
                onAddToCart={(book) =>
                  toast.success(
                    `${book.title} (${formatIdr(book.priceIdr)}) ditambahkan`,
                  )
                }
              />
            ) : (
              <EmptyState
                title="Tidak ada judul contoh yang cocok"
                description="Coba ubah kata kunci atau atur ulang filter kategori untuk melihat kartu buku."
                actionLabel="Atur Ulang Filter"
                onAction={() => {
                  setSearchQuery('');
                  setImprintTab('ALL');
                  setCategoryFilter('ALL');
                  setCurrentPage(1);
                }}
              />
            )}

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredBooks.length}
              onPageChange={setCurrentPage}
            />
          </div>

          {/* AuthorCard, ServiceCard & ArticleCard */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <AuthorCard
              name="Dr. Raka Prawira"
              affiliation="Peneliti Arsitektur Tropis · ITB"
              biography="Menulis sejumlah monograf mengenai arsitektur iklim tropis, material lokal, dan sejarah kota kolonial di Indonesia."
              publishedCount={4}
              to="/katalog"
            />

            <ServiceCard
              index={0}
              category="Editorial & Naskah"
              name="Editing Substantif & Proofreading"
              summary="Penyuntingan struktur argumen, konsistensi istilah, serta pemeriksaan ejaan PUEBI sebelum proses tata letak."
              deliverables="Naskah tersunting (track changes), catatan editorial, & lembar gaya selingkung."
              basePriceIdr={4500000}
              estimatedDays={14}
              onSelect={() =>
                toast.success('Permintaan simulasi layanan Limena Karya dicatat.')
              }
            />

            <ArticleCard
              category="Catatan Redaksi"
              imprintCode="PUSTAKA"
              publishedLabel="12 Des 2026"
              readMinutes={5}
              title="Bagaimana Redaksi Menilai Orisinalitas Gagasan dalam Kurasi Naskah"
              excerpt="Kurasi bukan sekadar memeriksa kelayakan pasar, melainkan membaca daya hidup argumen penulis bagi pembaca lima hingga sepuluh tahun ke depan."
              onClick={() =>
                toast.info('Membuka pratinjau esai editorial Limena Pustaka.')
              }
            />
          </div>
        </section>

        {/* SECTION 04: DASHBOARD TABLE & STATE VIEWS */}
        <section id="dashboard-states" className="space-y-8 scroll-mt-20">
          <SectionHeading
            eyebrow="04 · DataTable & State Views"
            title="Tabel Responsif, EmptyState, LoadingState & ErrorState"
            description="Pada layar tablet dan desktop (≥768px) tabel dapat diurutkan per kolom; pada layar mobile tabel otomatis beralih menjadi kartu tumpuk yang mudah dibaca."
            accent="navy"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Simulasi Kondisi DataTable:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'populated', label: 'Data Terisi' },
                  { id: 'loading', label: 'LoadingState' },
                  { id: 'empty', label: 'EmptyState' },
                  { id: 'error', label: 'ErrorState' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setTableViewState(st.id)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    tableViewState === st.id
                      ? 'bg-[#132A3E] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
                  )}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {tableViewState === 'loading' && (
            <LoadingState label="Memuat daftar manuskrip dari server..." rows={4} />
          )}

          {tableViewState === 'empty' && (
            <EmptyState
              title="Belum ada manuskrip pada antrean ini"
              description="Naskah yang diajukan melalui Portal Penulis akan muncul di sini untuk ditinjau oleh dewan redaksi."
              actionLabel="Tampilkan Data Contoh"
              onAction={() => setTableViewState('populated')}
            />
          )}

          {tableViewState === 'error' && (
            <ErrorState
              message="Koneksi ke layanan sinkronisasi data mengalami gangguan sementara."
              onRetry={() => setTableViewState('populated')}
            />
          )}

          {tableViewState === 'populated' && (
            <DataTable
              data={SAMPLE_TABLE_ROWS}
              columns={tableColumns}
              rowKey={(row) => row.id}
            />
          )}
        </section>

        {/* SECTION 05: 4 LAYOUTS INSPECTOR */}
        <section id="layouts" className="space-y-8 scroll-mt-20">
          <SectionHeading
            eyebrow="05 · Arsitektur Empat Layout"
            title="PublicLayout, AdminLayout, AuthorLayout & CustomerLayout"
            description="Setiap portal menggunakan struktur sidebar + breadcrumb header yang konsisten dengan warna aksen masing-masing imprint."
            accent="pustaka"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1">
              {(
                [
                  { id: 'public', label: 'PublicLayout' },
                  { id: 'admin', label: 'AdminLayout' },
                  { id: 'author', label: 'AuthorLayout' },
                  { id: 'customer', label: 'CustomerLayout' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setLayoutPreview(tab.id);
                    if (tab.id === 'admin') setPreviewNavId('curation');
                    if (tab.id === 'author') setPreviewNavId('manuscripts');
                    if (tab.id === 'customer') setPreviewNavId('services');
                  }}
                  className={cn(
                    'rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    layoutPreview === tab.id
                      ? 'bg-white text-[#132A3E] shadow-xs'
                      : 'text-slate-600 hover:text-[#132A3E]',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <Button size="sm" variant="outline" asChild>
                <Link to="/penulis">Buka /penulis</Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link to="/pelanggan">Buka /pelanggan</Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link to="/admin">Buka /admin</Link>
              </Button>
            </div>
          </div>

          {/* Live Shell Preview Frame */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-[0_8px_24px_-12px_rgba(19,42,62,0.08)]">
            {layoutPreview === 'public' ? (
              <div className="bg-[#F8F9FA]">
                <div className="border-b border-slate-200 bg-white px-6 h-14 flex items-center justify-between">
                  <span className="font-display text-lg font-semibold text-[#132A3E]">
                    LIMENA
                  </span>
                  <div className="hidden md:flex items-center gap-5 text-xs font-medium text-slate-600">
                    <span className="text-[#132A3E] underline underline-offset-4 decoration-[#1D4ED8]">
                      Limena Pustaka
                    </span>
                    <span>Limena Karya</span>
                    <span>Toko Buku</span>
                    <span>Portal Penulis</span>
                  </div>
                  <span className="rounded bg-[#132A3E] px-3 py-1 text-xs text-white">
                    Masuk Akun
                  </span>
                </div>
                <div className="p-8 space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                    PublicLayout · Website Publik &amp; Toko Buku
                  </p>
                  <p className="font-display text-2xl text-[#132A3E]">
                    MainHeader + Konten Editorial + MainFooter + CartDrawer
                  </p>
                  <p className="font-editorial text-sm text-slate-600 max-w-2xl leading-relaxed">
                    Digunakan pada halaman Beranda, Limena Pustaka, Limena
                    Karya, Toko Buku, serta halaman Detail Buku. Header 64px
                    menjaga ruang pandang tetap lega di desktop maupun mobile.
                  </p>
                </div>
                <div className="border-t border-slate-200 bg-white px-6 py-4 flex justify-between text-xs text-slate-500">
                  <span>PT Lintas Menara Nalar</span>
                  <span>MainFooter</span>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[360px] bg-[#F8F9FA]">
                <DashboardSidebar
                  portalTitle={
                    layoutPreview === 'admin'
                      ? 'Dashboard Redaksi'
                      : layoutPreview === 'author'
                        ? 'Portal Penulis'
                        : 'Portal Layanan'
                  }
                  portalSubtitle={
                    layoutPreview === 'admin'
                      ? 'PT Lintas Menara Nalar'
                      : layoutPreview === 'author'
                        ? 'Imprint Limena Pustaka'
                        : 'Imprint Limena Karya'
                  }
                  accent={
                    layoutPreview === 'admin'
                      ? 'navy'
                      : layoutPreview === 'author'
                        ? 'pustaka'
                        : 'karya'
                  }
                  items={layoutSidebarItems[layoutPreview]}
                  activeId={previewNavId}
                  onSelect={setPreviewNavId}
                  mobileOpen={previewSidebarOpen}
                  onMobileClose={() => setPreviewSidebarOpen(false)}
                  footerContent={
                    <span className="text-slate-500">
                      Sesi aktif · pratinjau layout
                    </span>
                  }
                />
                <div className="flex-1 flex flex-col min-w-0">
                  <DashboardHeader
                    onOpenSidebar={() => setPreviewSidebarOpen(true)}
                    breadcrumbs={[
                      { label: 'LIMENA', to: '/' },
                      {
                        label:
                          layoutPreview === 'admin'
                            ? 'Dashboard Admin'
                            : layoutPreview === 'author'
                              ? 'Portal Penulis'
                              : 'Portal Pelanggan',
                      },
                      {
                        label:
                          layoutSidebarItems[layoutPreview].find(
                            (i) => i.id === previewNavId,
                          )?.label || 'Ringkasan',
                      },
                    ]}
                    title={
                      layoutSidebarItems[layoutPreview].find(
                        (i) => i.id === previewNavId,
                      )?.label || 'Ringkasan Portal'
                    }
                    subtitle={
                      layoutPreview === 'admin'
                        ? 'Aksen Deep Navy Ink (#132A3E) untuk tata kelola redaksi, invoice, dan produksi.'
                        : layoutPreview === 'author'
                          ? 'Aksen Limena Pustaka (#1D4ED8) untuk pengajuan naskah, progres produksi, dan royalti.'
                          : 'Aksen Limena Karya (#0D8A6A) untuk permintaan layanan, quotation, invoice, dan pesanan buku.'
                    }
                    actions={
                      <Button
                        size="sm"
                        variant={
                          layoutPreview === 'author'
                            ? 'pustaka'
                            : layoutPreview === 'customer'
                              ? 'karya'
                              : 'default'
                        }
                        onClick={() =>
                          toast.info(`Aksi utama pada ${layoutPreview}Layout dijalankan`)
                        }
                      >
                        Aksi Utama
                      </Button>
                    }
                  />
                  <div className="p-6 space-y-3">
                    <div className="rounded-lg border border-slate-200 bg-white p-5">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Menu Terpilih: {previewNavId}
                      </p>
                      <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                        Klik item di sidebar kiri untuk melihat pembaruan judul
                        halaman dan breadcrumb secara langsung. Pada ukuran layar
                        kecil (&lt;1024px), sidebar berubah menjadi laci geser
                        yang dapat dibuka dari tombol menu di DashboardHeader.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
