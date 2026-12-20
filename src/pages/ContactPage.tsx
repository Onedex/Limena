import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input, Label, SelectInput, Textarea } from '../components/ui/primitives';
import { SeoHead } from '../components/SeoHead';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.'),
  email: z.string().trim().email('Alamat email tidak valid.'),
  phone: z.string().trim().optional(),
  topic: z.enum([
    'UMUM',
    'REDAKSI_PUSTAKA',
    'LAYANAN_KARYA',
    'PEMESANAN_BUKU',
    'KERJA_SAMA',
  ]),
  subject: z.string().trim().min(4, 'Subjek pesan minimal 4 karakter.'),
  message: z.string().trim().min(15, 'Pesan minimal 15 karakter.'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const [ticketCode, setTicketCode] = useState<string | null>(null);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      topic: 'UMUM',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengirim pesan.');
      }
      setTicketCode(data.inquiry.code);
      form.reset();
      toast.success(data.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengirim pesan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <SeoHead
        title="Hubungi Kami — PT Lintas Menara Nalar (LIMENA)"
        description="Hubungi redaksi Limena Pustaka, konsultan layanan Limena Karya, atau layanan pelanggan toko buku PT Lintas Menara Nalar."
        canonicalPath="/kontak"
      />

      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold tracking-widest uppercase text-[#1D4ED8]">
          Hubungi Redaksi &amp; Layanan Pelanggan
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#132A3E]">
          Kontak PT Lintas Menara Nalar
        </h1>
        <p className="font-editorial text-lg text-slate-600 leading-relaxed">
          Sampaikan pertanyaan mengenai pengiriman naskah, konsultasi penerbitan
          Limena Karya, pengadaan buku perpustakaan, atau kemitraan media.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <aside className="lg:col-span-5 space-y-6 rounded-lg border border-slate-200 bg-white p-8">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-medium text-[#132A3E]">
              Kantor &amp; Meja Redaksi
            </h2>
            <dl className="space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <Building2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-1" />
                <div>
                  <dt className="font-semibold text-[#132A3E]">Perusahaan</dt>
                  <dd>PT Lintas Menara Nalar (Penerbit LIMENA)</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-1" />
                <div>
                  <dt className="font-semibold text-[#132A3E]">Alamat Kantor</dt>
                  <dd>
                    Jl. Kemang Selatan VIII No. 18, Jakarta Selatan 12730,
                    Indonesia
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#0D8A6A] shrink-0 mt-1" />
                <div>
                  <dt className="font-semibold text-[#132A3E]">Surat Elektronik</dt>
                  <dd>redaksi@limena.id · karya@limena.id</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#0D8A6A] shrink-0 mt-1" />
                <div>
                  <dt className="font-semibold text-[#132A3E]">Telepon</dt>
                  <dd className="tabular-nums">+62 21 719 4480</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-slate-500 shrink-0 mt-1" />
                <div>
                  <dt className="font-semibold text-[#132A3E]">Jam Operasional</dt>
                  <dd>Senin – Jumat, 09.00 – 17.00 WIB</dd>
                </div>
              </div>
            </dl>
          </div>
        </aside>

        <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-8">
          {ticketCode ? (
            <div className="py-8 space-y-4">
              <div className="flex items-center gap-3 text-[#0D8A6A]">
                <CheckCircle2 className="h-6 w-6" />
                <h2 className="font-display text-2xl font-medium text-[#132A3E]">
                  Pesan Berhasil Terkirim
                </h2>
              </div>
              <p className="font-editorial text-base text-slate-700 leading-relaxed">
                Terima kasih telah menghubungi LIMENA. Nomor referensi pesan
                Anda adalah{' '}
                <strong className="font-mono text-[#132A3E]">{ticketCode}</strong>.
                Tim kami akan menanggapi dalam 1–2 hari kerja.
              </p>
              <Button variant="outline" onClick={() => setTicketCode(null)}>
                Kirim Pesan Lainnya
              </Button>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <h2 className="font-display text-2xl font-medium text-[#132A3E]">
                Formulir Pesan Langsung
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contact-name">Nama Lengkap</Label>
                  <Input
                    id="contact-name"
                    placeholder="Nama lengkap Anda"
                    {...form.register('name')}
                  />
                  {form.formState.errors.name && (
                    <p className="mt-1 text-xs text-[#E85D4A]">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="contact-email">Alamat Email</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="nama@email.com"
                    {...form.register('email')}
                  />
                  {form.formState.errors.email && (
                    <p className="mt-1 text-xs text-[#E85D4A]">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contact-phone">Telepon / WhatsApp (Opsional)</Label>
                  <Input
                    id="contact-phone"
                    placeholder="0812..."
                    {...form.register('phone')}
                  />
                </div>
                <div>
                  <Label htmlFor="contact-topic">Divisi Tujuan</Label>
                  <SelectInput id="contact-topic" {...form.register('topic')}>
                    <option value="UMUM">Informasi Umum LIMENA</option>
                    <option value="REDAKSI_PUSTAKA">
                      Redaksi &amp; Naskah Limena Pustaka
                    </option>
                    <option value="LAYANAN_KARYA">
                      Layanan &amp; Cetak Limena Karya
                    </option>
                    <option value="PEMESANAN_BUKU">
                      Pemesanan Buku &amp; Pengadaan
                    </option>
                    <option value="KERJA_SAMA">
                      Kerja Sama &amp; Media
                    </option>
                  </SelectInput>
                </div>
              </div>

              <div>
                <Label htmlFor="contact-subject">Subjek</Label>
                <Input
                  id="contact-subject"
                  placeholder="Ringkasan topik pesan"
                  {...form.register('subject')}
                />
                {form.formState.errors.subject && (
                  <p className="mt-1 text-xs text-[#E85D4A]">
                    {form.formState.errors.subject.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="contact-message">Isi Pesan</Label>
                <Textarea
                  id="contact-message"
                  rows={5}
                  placeholder="Tuliskan pertanyaan atau kebutuhan penerbitan Anda..."
                  {...form.register('message')}
                />
                {form.formState.errors.message && (
                  <p className="mt-1 text-xs text-[#E85D4A]">
                    {form.formState.errors.message.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="pustaka"
                size="lg"
                disabled={submitting}
              >
                {submitting ? 'Mengirim pesan...' : 'Kirim Pesan'}
              </Button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
