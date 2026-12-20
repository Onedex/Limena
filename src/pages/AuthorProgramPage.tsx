import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2, FileText, Shield } from 'lucide-react';
import { Button } from '../components/ui/button';
import { SeoHead } from '../components/SeoHead';

export function AuthorProgramPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <SeoHead
        title="Program Penulis & Pengajuan Naskah — Limena Pustaka"
        description="Panduan pengiriman naskah ke Limena Pustaka, kriteria penilaian Grade A/B/C/D, skema royalti transparan, serta jalur alternatif Limena Karya."
        canonicalPath="/program-penulis"
      />

      {/* Header */}
      <section className="rounded-lg border border-slate-200 bg-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#1D4ED8]">
            Program Penulis · Limena Pustaka
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#132A3E] leading-tight">
            Terbitkan Gagasan Terbaik Anda Bersama Dewan Redaksi LIMENA
          </h1>
          <p className="font-editorial text-lg text-slate-600 leading-relaxed">
            &ldquo;Setiap gagasan punya ruang untuk tumbuh.&rdquo; Kami mengundang
            penulis, peneliti, praktisi, dan sastrawan mengirimkan naskah utuh
            untuk dinilai secara objektif dalam sistem kurasi terbuka kami.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="pustaka" size="lg" asChild>
              <Link to="/penulis">
                Kirim Naskah di Portal Penulis
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/layanan/konsultasi-penerbitan">
                Konsultasikan Ide Buku
              </Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-[#F8F9FA] p-6 space-y-4">
          <p className="text-sm font-semibold text-[#132A3E]">
            Keuntungan Penulis Terkurasi (Grade A)
          </p>
          <ul className="space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                100% biaya penyuntingan, sampul, layout, ISBN, dan cetak perdana
                ditanggung oleh Limena Pustaka.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                Royalti bersih mulai 15% dari harga jual resmi dengan laporan
                penjualan dapat dipantau langsung di Portal Penulis.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                Distribusi di Toko Buku Resmi LIMENA, kanal marketplace mitra,
                serta jaringan pengadaan perpustakaan.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Grade Evaluation */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">
            Standar Penilaian
          </p>
          <h2 className="font-display text-3xl font-medium text-[#132A3E]">
            Empat Hasil Evaluasi Kurasi (Grade A–D)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              grade: 'Grade A',
              color: 'text-[#1D4ED8]',
              title: 'Terbit Penuh Limena Pustaka',
              desc: 'Naskah memenuhi seluruh kriteria mutu isi & pasar, langsung ditawarkan kontrak penerbitan resmi.',
            },
            {
              grade: 'Grade B',
              color: 'text-[#E8A317]',
              title: 'Opsi Pendampingan Karya',
              desc: 'Naskah berpotensi kuat namun butuh penguatan struktur. Penulis bebas menerima atau menolak opsi layanan berbayar Limena Karya.',
            },
            {
              grade: 'Grade C',
              color: 'text-[#132A3E]',
              title: 'Revisi & Kirim Ulang',
              desc: 'Penulis menerima catatan perbaikan konkret dari editor untuk diperbaiki dan diajukan ulang kapan saja.',
            },
            {
              grade: 'Grade D',
              color: 'text-[#E85D4A]',
              title: 'Belum Sesuai Kurasi',
              desc: 'Naskah belum selaras dengan fokus delapan kategori penerbitan Limena Pustaka saat ini.',
            },
          ].map((item) => (
            <div
              key={item.grade}
              className="rounded-lg border border-slate-200 bg-white p-6 space-y-3"
            >
              <p className={`text-xs font-bold uppercase tracking-wider ${item.color}`}>
                {item.grade}
              </p>
              <h3 className="font-display text-xl font-medium text-[#132A3E]">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Manuscript Requirements */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-2.5">
          <FileText className="h-5 w-5 text-[#1D4ED8]" />
          <h3 className="font-display text-xl font-medium text-[#132A3E]">
            Format Naskah
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Kirimkan naskah utuh (minimal 20.000 kata untuk nonfiksi/novel)
            dalam berkas PDF atau DOCX beserta sinopsis 300–600 kata.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-2.5">
          <Shield className="h-5 w-5 text-[#0D8A6A]" />
          <h3 className="font-display text-xl font-medium text-[#132A3E]">
            Keaslian Karya
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Naskah merupakan karya asli penulis, bebas plagiarisme, dan tidak
            sedang terikat kontrak penerbitan eksklusif pihak lain.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-2.5">
          <Award className="h-5 w-5 text-[#E8A317]" />
          <h3 className="font-display text-xl font-medium text-[#132A3E]">
            Waktu Telaah
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Dewan redaksi memberikan status awal dalam 5 hari kerja dan laporan
            penilaian kurasi lengkap maksimal 21 hari kerja.
          </p>
        </div>
      </section>
    </div>
  );
}
