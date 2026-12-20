import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { serviceAddons, servicePackages, servicesCatalog } from './schema.ts';

let ensuredPromise: Promise<void> | null = null;

/**
 * Ensures all 9 Limena Karya services, sample packages, and sample add-ons exist.
 * Non-destructive: never overwrites prices/packages/add-ons already edited by Admin.
 */
export async function ensureLimenaKaryaCatalogSeeded(): Promise<void> {
  if (!ensuredPromise) {
    ensuredPromise = runSeed().catch((err) => {
      ensuredPromise = null;
      throw err;
    });
  }
  return ensuredPromise;
}

async function runSeed(): Promise<void> {
  const existing = await db.select().from(servicesCatalog);
  const byCode = new Map(existing.map((s) => [s.code, s]));
  const bySlug = new Map(existing.map((s) => [s.slug, s]));

  // Ensure #2 (LK-ED) cleanly represents "Editing" while preserving ID/FK references
  // and ensure #9 (LK-PF) exists as standalone "Proofreading".
  const editingRow = byCode.get('LK-ED') ?? bySlug.get('editing-dan-proofreading');
  if (editingRow && editingRow.name === 'Editing dan Proofreading') {
    await db
      .update(servicesCatalog)
      .set({
        name: 'Editing',
        summary:
          'Penyuntingan substantif dan copyediting mendalam untuk memperkuat struktur argumen, kejelasan kalimat, koherensi antarbab, serta konsistensi gaya bahasa Indonesia baku.',
        deliverables:
          'Catatan editorial menyeluruh, naskah teredit dengan lacak-perubahan (track changes), serta berkas final siap proofreading atau layout.',
        updatedAt: new Date(),
      })
      .where(eq(servicesCatalog.id, editingRow.id));
  }

  // Ensure Layout service label matches Prompt 8 ("Layout dan Typesetting")
  const layoutRow = byCode.get('LK-LY') ?? bySlug.get('layout-dan-typesetting');
  if (layoutRow && layoutRow.name === 'Layout Buku') {
    await db
      .update(servicesCatalog)
      .set({
        name: 'Layout dan Typesetting',
        updatedAt: new Date(),
      })
      .where(eq(servicesCatalog.id, layoutRow.id));
  }

  // Insert standalone Proofreading if missing (service #9)
  let proofreadingId = (byCode.get('LK-PF') ?? bySlug.get('proofreading-profesional'))?.id;
  if (!proofreadingId) {
    const [created] = await db
      .insert(servicesCatalog)
      .values({
        slug: 'proofreading-profesional',
        code: 'LK-PF',
        name: 'Proofreading',
        category: 'Editorial',
        summary:
          'Pemeriksaan ketelitian akhir (final proof) untuk kesalahan ketik, tanda baca, ejaan baku EYD V, konsistensi istilah, catatan kaki, dan kesiapan naik cetak.',
        deliverables:
          'Berkas koreksi akhir beranotasi, daftar temuan tipografi/ejaan, serta versi naskah bersih siap cetak atau terbit digital.',
        scopeItems: [
          'Pemeriksaan salah ketik (typo), spasi ganda, dan tanda baca',
          'Penyelarasan ejaan sesuai kaidah EYD V dan KBBI terbaru',
          'Verifikasi konsistensi penomoran bab, tabel, gambar, dan daftar isi',
          'Pemeriksaan ulang catatan kaki, kutipan, dan daftar pustaka',
        ],
        processSteps: [
          { step: '01. Penerimaan Naskah Final', detail: 'Klien menyerahkan naskah yang sudah selesai diedit atau sudah berupa PDF proof.' },
          { step: '02. Pembacaan Teliti Lapis 1', detail: 'Proofreader menandai seluruh kesalahan ejaan, tipografi, dan inkonsistensi.' },
          { step: '03. Verifikasi & Penyesuaian', detail: 'Tim mengonfirmasi istilah khusus/nama diri bersama penulis sebelum finalisasi.' },
          { step: '04. Penyerahan Bersih', detail: 'Penyerahan berkas siap layout atau siap naik cetak bebas salah ketik.' },
        ],
        requirementsList: [
          'Naskah final dalam format .docx atau PDF galley proof hasil layout',
          'Daftar istilah khusus atau glosarium internal (bila ada)',
        ],
        faqs: [
          {
            question: 'Apa perbedaan layanan Editing dan Proofreading?',
            answer: 'Editing memperbaiki struktur argumen, alur bab, dan gaya kalimat. Proofreading adalah pemeriksaan ketelitian akhir terhadap salah ketik, tanda baca, dan EYD V sebelum buku dicetak.',
          },
          {
            question: 'Bisakah proofreading dilakukan di atas file PDF hasil layout?',
            answer: 'Ya, tim kami menerima koreksi langsung di atas PDF proof menggunakan anotasi standar percetakan.',
          },
        ],
        basePriceIdr: 2200000,
        estimatedDays: 7,
        isActive: true,
      })
      .returning();
    proofreadingId = created.id;
  }

  // Ensure initial DB-editable packages exist per service (non-destructive via onConflictDoNothing)
  const existingPkgs = await db.select().from(servicePackages);
  const existingPkgServiceIds = new Set(existingPkgs.map((p) => p.serviceId));
  {
    const refreshedServices = await db.select().from(servicesCatalog);
    const idOf = (code: string) => refreshedServices.find((s) => s.code === code)?.id;

    const seedPkgs = [
      { code: 'GW-STD', serviceCode: 'LK-GW', name: 'Ghostwriting Biografi Ringkas', tier: 'STANDARD', priceIdr: 28000000, turnaroundDays: 60, featuresSummary: 'Hingga 35.000 kata, 6 sesi wawancara, outline bab, 2x revisi substantif.' },
      { code: 'GW-PRO', serviceCode: 'LK-GW', name: 'Ghostwriting Eksekutif & Riset', tier: 'PROFESSIONAL', priceIdr: 45000000, turnaroundDays: 90, featuresSummary: 'Hingga 55.000 kata, 10 sesi wawancara, riset mendalam, NDA penuh, 3x revisi.' },
      { code: 'ED-STD', serviceCode: 'LK-ED', name: 'Copyediting Bahasa & Alur', tier: 'STANDARD', priceIdr: 4500000, turnaroundDays: 14, featuresSummary: 'Hingga 40.000 kata, perbaikan kalimat & EYD V, track changes lengkap.' },
      { code: 'ED-PRO', serviceCode: 'LK-ED', name: 'Editing Substantif & Struktur', tier: 'PROFESSIONAL', priceIdr: 7200000, turnaroundDays: 21, featuresSummary: 'Audit struktur bab, penguatan argumen, catatan editorial mendalam + copyediting.' },
      { code: 'PF-STD', serviceCode: 'LK-PF', name: 'Proofreading Naskah Standar', tier: 'STANDARD', priceIdr: 2200000, turnaroundDays: 7, featuresSummary: 'Hingga 40.000 kata, cek typo, tanda baca, EYD V, dan laporan koreksi.' },
      { code: 'PF-GAL', serviceCode: 'LK-PF', name: 'Proofreading Galley Siap Cetak', tier: 'PROFESSIONAL', priceIdr: 3100000, turnaroundDays: 10, featuresSummary: 'Pemeriksaan PDF layout, nomor halaman, daftar isi, dan tabel/gambar.' },
      { code: 'DS-STD', serviceCode: 'LK-DS', name: 'Desain Sampul 3 Konsep', tier: 'STANDARD', priceIdr: 3200000, turnaroundDays: 10, featuresSummary: '3 konsep awal, 3x revisi, master cetak CMYK PDF/X + versi e-book.' },
      { code: 'LY-STD', serviceCode: 'LK-LY', name: 'Layout Buku Teks & Nonfiksi', tier: 'STANDARD', priceIdr: 3800000, turnaroundDays: 12, featuresSummary: 'Hingga 250 halaman, sampel 15 halaman awal, file PDF siap cetak.' },
      { code: 'PK-STD', serviceCode: 'LK-PK', name: 'Paket Penerbitan Mandiri', tier: 'STANDARD', priceIdr: 14500000, turnaroundDays: 35, featuresSummary: 'Editing, sampul, layout, ISBN, dan cetak perdana 100 eksemplar.' },
      { code: 'PR-POD', serviceCode: 'LK-PR', name: 'Cetak Perdana 100 Eksemplar', tier: 'STANDARD', priceIdr: 6500000, turnaroundDays: 14, featuresSummary: 'Ukuran 14×21 cm, bookpaper 72gsm, softcover laminasi doff/glossy.' },
      { code: 'IS-STD', serviceCode: 'LK-IS', name: 'Administrasi ISBN & KDT', tier: 'STANDARD', priceIdr: 1250000, turnaroundDays: 10, featuresSummary: 'Pendampingan berkas ISBN Perpusnas, barcode, dan lembar KDT.' },
      { code: 'KN-STD', serviceCode: 'LK-KN', name: 'Konsultasi Strategi Buku 1-on-1', tier: 'STANDARD', priceIdr: 950000, turnaroundDays: 5, featuresSummary: 'Sesi 90 menit bersama editor senior + ringkasan roadmap penerbitan.' },
    ];

    const values = seedPkgs
      .map((p) => {
        const serviceId = idOf(p.serviceCode);
        if (!serviceId || existingPkgServiceIds.has(serviceId)) return null;
        return {
          serviceId,
          code: p.code,
          name: p.name,
          tier: p.tier,
          priceIdr: p.priceIdr,
          turnaroundDays: p.turnaroundDays,
          featuresSummary: p.featuresSummary,
          isActive: true,
        };
      })
      .filter(Boolean) as Array<typeof servicePackages.$inferInsert>;

    if (values.length > 0) {
      await db.insert(servicePackages).values(values).onConflictDoNothing();
    }
  }

  // Ensure initial DB-editable add-ons exist (only inserted when table is empty)
  const existingAddons = await db.select().from(serviceAddons);
  if (existingAddons.length === 0) {
    const refreshedServices = await db.select().from(servicesCatalog);
    const idOf = (code: string) => refreshedServices.find((s) => s.code === code)?.id ?? null;

    const seedAddons: Array<typeof serviceAddons.$inferInsert> = [
      { serviceId: idOf('LK-GW'), code: 'ADD-GW-INT', name: 'Sesi Wawancara Tambahan (2 Sesi)', description: 'Dua sesi wawancara rekaman tambahan @90 menit beserta ringkasan poin penting.', priceIdr: 2500000, estimatedDays: 5, isActive: true },
      { serviceId: idOf('LK-GW'), code: 'ADD-GW-RES', name: 'Riset Arsip & Data Mendalam', description: 'Penelusuran sumber primer, regulasi, dan verifikasi data lintas pustaka.', priceIdr: 4000000, estimatedDays: 10, isActive: true },
      { serviceId: idOf('LK-DS'), code: 'ADD-DS-ILL', name: 'Ilustrasi Sampul Orisinal Custom', description: 'Pembuatan ilustrasi khusus oleh ilustrator Limena Karya untuk sampul depan.', priceIdr: 2200000, estimatedDays: 7, isActive: true },
      { serviceId: idOf('LK-LY'), code: 'ADD-LY-EPUB', name: 'Konversi EPUB Reflowable', description: 'Penyiapan versi e-book EPUB siap edar untuk toko buku digital.', priceIdr: 1800000, estimatedDays: 4, isActive: true },
      { serviceId: idOf('LK-PR'), code: 'ADD-PR-HC', name: 'Upgrade Hardcover & Pita Pembatas', description: 'Peningkatan jilid sampul keras lengkap dengan pita pembatas dan emboss judul.', priceIdr: 2800000, estimatedDays: 5, isActive: true },
      { serviceId: null, code: 'ADD-EXP', name: 'Jalur Prioritas (Express)', description: 'Percepatan antrean pengerjaan tim editorial dan produksi sesuai kapasitas.', priceIdr: 2000000, estimatedDays: 0, isActive: true },
    ];
    await db.insert(serviceAddons).values(seedAddons).onConflictDoNothing();
  }
}
