export const LIMENA_COLORS = [
  {
    token: '--limena-bg',
    name: 'Canvas Alabaster',
    hex: '#F8F9FA',
    role: 'Latar utama website publik & portal (60%)',
  },
  {
    token: '--limena-navy',
    name: 'Deep Navy Ink',
    hex: '#132A3E',
    role: 'Tipografi utama, sidebar, dan aksi primer',
  },
  {
    token: '--limena-pustaka',
    name: 'Limena Pustaka Blue',
    hex: '#1D4ED8',
    role: 'Identitas imprint kurasi & aksen editorial',
  },
  {
    token: '--limena-blue',
    name: 'Editorial Blue',
    hex: '#3B82F6',
    role: 'Aksen sekunder & sorotan interaktif',
  },
  {
    token: '--limena-karya',
    name: 'Limena Karya Jade',
    hex: '#0D8A6A',
    role: 'Identitas imprint layanan profesional',
  },
  {
    token: '--limena-gold',
    name: 'Archival Gold',
    hex: '#E8A317',
    role: 'Status menunggu verifikasi & revisi Grade C',
  },
  {
    token: '--limena-coral',
    name: 'Editorial Coral',
    hex: '#E85D4A',
    role: 'Peringatan, penolakan, & error state',
  },
  {
    token: '--limena-sky',
    name: 'Sky Reference',
    hex: '#2E90FA',
    role: 'Penanda informasi & tautan analitik',
  },
] as const;

export const LIMENA_TYPOGRAPHY = [
  {
    name: 'Display Hero',
    family: 'Newsreader',
    className: 'font-display text-4xl sm:text-5xl font-medium tracking-tight leading-[1.12]',
    spec: 'clamp(2.25rem, 4vw, 3.25rem) · 500 · lh 1.12',
    sample: 'Setiap gagasan punya ruang untuk tumbuh.',
  },
  {
    name: 'Section Heading',
    family: 'Newsreader',
    className: 'font-display text-2xl sm:text-3xl font-medium tracking-tight leading-[1.2]',
    spec: '24px–32px · 500 · lh 1.2',
    sample: 'Kurasi Editorial & Manajemen Produksi Buku',
  },
  {
    name: 'Editorial Prose',
    family: 'Literata',
    className: 'font-editorial text-base leading-[1.75] text-slate-700',
    spec: '16px · 400 · lh 1.75 · measure 65–72ch',
    sample:
      'Setiap naskah yang masuk ke redaksi Limena Pustaka dibaca secara menyeluruh untuk menilai ketajaman gagasan, koherensi struktur, serta daya hidupnya bagi pembaca.',
  },
  {
    name: 'UI Body & Controls',
    family: 'Plus Jakarta Sans',
    className: 'font-sans text-sm font-medium leading-6 text-[#132A3E]',
    spec: '14px · 400–600 · lh 1.5',
    sample: 'Ajukan Naskah · Kelola Quotation · Verifikasi Pembayaran',
  },
  {
    name: 'Tabular & Code IDs',
    family: 'IBM Plex Mono',
    className: 'font-mono text-xs tabular-nums text-slate-700',
    spec: '12px–13px · tabular-nums',
    sample: 'MS-2026-001 · INV-2026-042 · Rp 148.000',
  },
] as const;

export const LIMENA_SPACING = [
  { token: 'space-2', px: '8px', rem: '0.5rem', usage: 'Jarak ikon & label kontrol' },
  { token: 'space-4', px: '16px', rem: '1rem', usage: 'Padding minimum container mobile' },
  { token: 'space-6', px: '24px', rem: '1.5rem', usage: 'Padding internal kartu & gap grid' },
  { token: 'space-8', px: '32px', rem: '2rem', usage: 'Jarak antar blok konten' },
  { token: 'space-12', px: '48px', rem: '3rem', usage: 'Jarak antar sub-seksi halaman' },
  { token: 'space-20', px: '80px', rem: '5rem', usage: 'Ritme antar seksi editorial utama' },
] as const;

export const LIMENA_RADII = [
  { token: 'radius-sm', value: '4px', usage: 'Status badge & kontrol segmen dalam' },
  { token: 'radius-md', value: '6px', usage: 'Button, input form, & item dropdown' },
  { token: 'radius-lg', value: '8px', usage: 'Card, DataTable, & modal dialog' },
  { token: 'radius-xl', value: '12px', usage: 'Media hero & panel sorotan editorial' },
] as const;

export const LIMENA_BREAKPOINTS = [
  { name: 'Mobile', key: 'base / sm', range: '< 768px (390px baseline)', layout: '1 kolom, navigasi laci mobile, tabel menjadi kartu tumpuk' },
  { name: 'Tablet', key: 'md', range: '768px – 1023px', layout: 'Grid 2 kolom proporsional, filter bar fleksibel' },
  { name: 'Desktop', key: 'lg / xl', range: '>= 1024px (1440px baseline)', layout: 'Grid 3–4 kolom, container max-w-7xl (1280px), sidebar 256px' },
] as const;
