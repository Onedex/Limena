import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../components/CartContext';
import { useAuth } from '../context/AuthContext';
import { authFetch } from '../lib/firebase';
import { Button } from '../components/ui/button';
import { Input, Label, Textarea } from '../components/ui/primitives';
import { EmptyState } from '../components/StateViews';
import { formatIdr } from '../lib/domain';
import { SeoHead } from '../components/SeoHead';

const checkoutSchema = z.object({
  recipientName: z.string().trim().min(2, 'Nama penerima wajib diisi.'),
  phone: z.string().trim().min(6, 'Nomor telepon aktif wajib diisi.'),
  shippingAddress: z
    .string()
    .trim()
    .min(10, 'Alamat pengiriman lengkap minimal 10 karakter.'),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const { items, subtotalIdr, totalCount, clearCart } = useCart();
  const { isAuthenticated, dbUser, signIn } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      recipientName: dbUser?.name || '',
      phone: dbUser?.phone || '',
      shippingAddress: '',
    },
  });

  useEffect(() => {
    if (dbUser) {
      if (!form.getValues('recipientName')) {
        form.setValue('recipientName', dbUser.name);
      }
      if (!form.getValues('phone') && dbUser.phone) {
        form.setValue('phone', dbUser.phone);
      }
    }
  }, [dbUser, form]);

  const onSubmit = async (values: CheckoutFormValues) => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          items: items.map((i) => ({
            bookId: i.bookId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat pesanan.');
      }
      clearCart();
      toast.success(
        `Pesanan ${data.order.code} & Invoice ${data.invoice.code} berhasil diterbitkan.`,
      );
      navigate('/pelanggan');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Gagal memproses checkout.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <SeoHead
        title="Checkout Pesanan — Toko Buku LIMENA"
        description="Selesaikan pemesanan buku terbitan PT Lintas Menara Nalar dan terbitkan invoice resmi pada portal pelanggan Anda."
        canonicalPath="/checkout"
      />

      <Link
        to="/keranjang"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#132A3E]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Keranjang Belanja
      </Link>

      <h1 className="font-display text-4xl font-medium text-[#132A3E]">
        Checkout &amp; Pengiriman
      </h1>

      {items.length === 0 ? (
        <EmptyState
          title="Belum ada buku untuk di-checkout"
          description="Tambahkan buku dari katalog terlebih dahulu sebelum melanjutkan ke formulir pengiriman."
          actionLabel="Buka Katalog Buku"
          onAction={() => navigate('/buku')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-7 sm:p-8 space-y-6">
            {!isAuthenticated ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-[#132A3E]">
                  <Lock className="h-5 w-5 text-[#1D4ED8]" />
                  <h2 className="font-display text-2xl font-medium">
                    Masuk untuk Menerbitkan Invoice
                  </h2>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Pesanan toko buku terhubung langsung dengan Portal Pelanggan
                  Anda untuk pelacakan pengiriman dan verifikasi pembayaran
                  invoice.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button variant="pustaka" asChild>
                    <Link to="/login?redirect=/checkout">
                      Masuk dengan Email
                    </Link>
                  </Button>
                  <Button variant="outline" onClick={() => signIn()}>
                    Masuk dengan Google
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-[#0D8A6A]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Masuk sebagai {dbUser?.email}</span>
                </div>
                <h2 className="font-display text-2xl font-medium text-[#132A3E]">
                  Alamat Pengiriman
                </h2>

                <div>
                  <Label htmlFor="co-recipient">Nama Penerima</Label>
                  <Input
                    id="co-recipient"
                    placeholder="Nama lengkap penerima"
                    {...form.register('recipientName')}
                  />
                  {form.formState.errors.recipientName && (
                    <p className="mt-1 text-xs text-[#E85D4A]">
                      {form.formState.errors.recipientName.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="co-phone">Nomor Telepon / WhatsApp</Label>
                  <Input
                    id="co-phone"
                    placeholder="0812..."
                    {...form.register('phone')}
                  />
                  {form.formState.errors.phone && (
                    <p className="mt-1 text-xs text-[#E85D4A]">
                      {form.formState.errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="co-address">Alamat Lengkap Pengiriman</Label>
                  <Textarea
                    id="co-address"
                    rows={4}
                    placeholder="Jalan, nomor rumah, kecamatan, kota, dan kode pos"
                    {...form.register('shippingAddress')}
                  />
                  {form.formState.errors.shippingAddress && (
                    <p className="mt-1 text-xs text-[#E85D4A]">
                      {form.formState.errors.shippingAddress.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="pustaka"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Memproses pesanan...'
                    : 'Buat Pesanan & Terbitkan Invoice'}
                </Button>
              </form>
            )}
          </section>

          <aside className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="font-display text-2xl font-medium text-[#132A3E]">
              Ringkasan Pesanan ({totalCount} eks)
            </h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {items.map((item) => (
                <div
                  key={item.bookId}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#132A3E] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {item.quantity} × {formatIdr(item.priceIdr)}
                    </p>
                  </div>
                  <span className="font-semibold text-[#132A3E] tabular-nums shrink-0">
                    {formatIdr(item.priceIdr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-base font-semibold text-[#132A3E]">
              <span>Total Tagihan</span>
              <span className="tabular-nums">{formatIdr(subtotalIdr)}</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
