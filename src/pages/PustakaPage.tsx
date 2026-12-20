import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { BookCover } from '../components/BookCover';
import { LoadingState } from '../components/StateViews';
import { formatIdr } from '../lib/domain';

export function PustakaPage() {
  const { data, isLoading } = useQuery<{
    books: Array<{
      id: number;
      slug: string;
      title: string;
      authorName: string;
      imprint: string;
      category: string;
      priceIdr: number;
      coverUrl: string | null;
    }>;
  }>({
    queryKey: ['books', 'PUSTAKA'],
    queryFn: async () => {
      const res = await fetch('/api/books?imprint=PUSTAKA');
      if (!res.ok) throw new Error('Gagal memuat buku Limena Pustaka.');
      return res.json();
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Imprint Header */}
      <section className="rounded-lg border border-slate-200 bg-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#1D4ED8]">
            Imprint Penerbit Utama · Limena Pustaka
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#132A3E] leading-tight">
            &ldquo;Setiap gagasan punya ruang untuk tumbuh.&rdquo;
          </h1>
          <p className="font-editorial text-lg text-slate-600 leading-relaxed">
            Limena Pustaka menerbitkan buku-buku pilihan nonfiksi, esai
            kebudayaan, pemikiran sosial, dan sastra berbasis kurasi editorial
            independen. Seluruh biaya produksi terbitan yang lolos kurasi Grade
            A ditanggung penerbit dengan skema royalti transparan bagi penulis.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="pustaka" size="lg" asChild>
              <Link to="/penulis">
                Kirim Naskah ke Redaksi
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/katalog?imprint=PUSTAKA">Lihat Terbitan Pustaka</Link>
            </Button>
          </div>
        </div>
        <div className="lg:col-span-5 space-y-4 rounded-lg border border-slate-200 bg-[#F8F9FA] p-6">
          <p className="text-sm font-semibold text-[#132A3E]">
            Kriteria Penilaian Dewan Redaksi
          </p>
          <ul className="space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                Kedalaman riset, keaslian gagasan, dan kekuatan argumentasi.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                Kualitas struktur naskah dan keluwesan bahasa Indonesia yang
                bernas.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                Relevansi jangka panjang dan daya jangkau komunitas pembaca.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Grading System A/B/C/D */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">
            Sistem Kurasi Terbuka
          </p>
          <h2 className="font-display text-3xl font-medium text-[#132A3E]">
            Mekanisme Evaluasi Grade A, B, C, dan D
          </h2>
          <p className="text-sm text-slate-600">
            Setiap naskah memperoleh laporan penilaian tertulis dari editor
            Limena Pustaka.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              grade: 'Grade A',
              accent: 'text-[#1D4ED8]',
              title: 'Ditawarkan Terbit Limena Pustaka',
              desc: 'Naskah memenuhi seluruh standar editorial dan siap masuk perjanjian penerbitan reguler dengan royalti penulis.',
            },
            {
              grade: 'Grade B',
              accent: 'text-[#E8A317]',
              title: 'Opsi Pengembangan Limena Karya',
              desc: 'Naskah potensial yang membutuhkan pendampingan intensif. Penawaran Limena Karya hanya diproses bila penulis menyetujui secara eksplisit.',
            },
            {
              grade: 'Grade C',
              accent: 'text-[#132A3E]',
              title: 'Dikembalikan untuk Revisi',
              desc: 'Penulis menerima catatan perbaikan struktural dan dapat mengirimkan ulang naskah revisi melalui Portal Penulis.',
            },
            {
              grade: 'Grade D',
              accent: 'text-[#E85D4A]',
              title: 'Belum Dapat Diterbitkan',
              desc: 'Naskah belum sesuai arah kurasi atau standar redaksi Limena Pustaka saat ini.',
            },
          ].map((item) => (
            <div
              key={item.grade}
              className="rounded-lg border border-slate-200 bg-white p-6 space-y-3"
            >
              <p className={`text-xs font-bold tracking-wider uppercase ${item.accent}`}>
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

      {/* Pustaka Titles */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-medium text-[#132A3E]">
            Katalog Terbitan Limena Pustaka
          </h2>
          <Link
            to="/katalog?imprint=PUSTAKA"
            className="text-sm font-medium text-[#1D4ED8] hover:underline"
          >
            Buka Toko Buku
          </Link>
        </div>
        {isLoading ? (
          <LoadingState label="Memuat terbitan Limena Pustaka..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {data?.books.map((book) => (
              <Link
                key={book.id}
                to={`/katalog/${book.slug}`}
                className="group rounded-lg border border-slate-200 bg-white overflow-hidden hover:shadow-md transition-shadow"
              >
                <BookCover
                  coverUrl={book.coverUrl}
                  title={book.title}
                  authorName={book.authorName}
                  imprint={book.imprint}
                />
                <div className="p-5 space-y-1.5">
                  <p className="text-xs text-slate-500">{book.category}</p>
                  <h3 className="font-display text-xl font-medium text-[#132A3E] group-hover:text-[#1D4ED8]">
                    {book.title}
                  </h3>
                  <div className="flex items-center justify-between pt-2 text-sm">
                    <span className="text-slate-600">{book.authorName}</span>
                    <span className="font-semibold text-[#132A3E] tabular-nums">
                      {formatIdr(book.priceIdr)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
