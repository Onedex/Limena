import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useCart } from './CartContext';
import { useAuth } from '../context/AuthContext';
import { authFetch } from '../lib/firebase';
import { formatIdr } from '../lib/domain';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input, Label, Textarea } from './ui/primitives';

const checkoutSchema = z.object({
  recipientName: z.string().trim().min(2, 'Nama penerima wajib diisi'),
  phone: z.string().trim().min(6, 'Nomor telepon aktif wajib diisi'),
  shippingAddress: z
    .string()
    .trim()
    .min(10, 'Alamat pengiriman lengkap minimal 10 karakter'),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CartDrawer() {
  const {
    items,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
    clearCart,
    subtotalIdr,
    totalCount,
  } = useCart();
  const { isAuthenticated, dbUser } = useAuth();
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

  const handleCheckout = async (values: CheckoutFormValues) => {
    if (!isAuthenticated) {
      setIsOpen(false);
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
      setIsOpen(false);
      toast.success(
        `Pesanan ${data.order.code} dan Invoice ${data.invoice.code} berhasil dibuat.`,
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
    <>
      {totalCount > 0 && !isOpen && (
        <div className="fixed bottom-5 right-5 z-40">
          <Button
            variant="pustaka"
            size="lg"
            onClick={() => setIsOpen(true)}
            className="shadow-lg"
            aria-label={`Buka keranjang belanja (${totalCount} buku)`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums">
              Keranjang ({totalCount}) · {formatIdr(subtotalIdr)}
            </span>
          </Button>
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Keranjang Belanja LIMENA</DialogTitle>
            <DialogDescription>
              Pesanan terbitan resmi PT Lintas Menara Nalar akan menerbitkan
              invoice otomatis pada portal Anda.
            </DialogDescription>
          </DialogHeader>

          {items.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                Keranjang Anda masih kosong.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/buku');
                }}
              >
                Jelajahi Katalog Buku
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {items.map((item) => (
                  <div
                    key={item.bookId}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#132A3E] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.authorName} ·{' '}
                        <span className="tabular-nums">
                          {formatIdr(item.priceIdr)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.bookId, item.quantity - 1)
                        }
                        aria-label={`Kurangi jumlah ${item.title}`}
                        className="h-8 w-8 rounded border border-slate-300 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.bookId, item.quantity + 1)
                        }
                        aria-label={`Tambah jumlah ${item.title}`}
                        className="h-8 w-8 rounded border border-slate-300 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.bookId)}
                        aria-label={`Hapus ${item.title} dari keranjang`}
                        className="h-8 w-8 rounded text-slate-400 hover:text-[#E85D4A] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-base font-semibold text-[#132A3E]">
                <span>Total Pembayaran</span>
                <span className="tabular-nums">{formatIdr(subtotalIdr)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsOpen(false);
                    navigate('/keranjang');
                  }}
                >
                  Halaman Keranjang
                </Button>
                <Button
                  type="button"
                  variant="pustaka"
                  onClick={() => {
                    setIsOpen(false);
                    navigate('/checkout');
                  }}
                >
                  Halaman Checkout
                </Button>
              </div>

              {!isAuthenticated ? (
                <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <p className="text-sm text-slate-700">
                    Masuk ke akun LIMENA Anda untuk menerbitkan pesanan dan
                    invoice resmi PT Lintas Menara Nalar.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/login?redirect=/checkout');
                    }}
                  >
                    Masuk Akun untuk Checkout
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={form.handleSubmit(handleCheckout)}
                  className="space-y-4 pt-2 border-t border-slate-200"
                >
                  <div>
                    <Label htmlFor="checkout-recipient">Nama Penerima</Label>
                    <Input
                      id="checkout-recipient"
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
                    <Label htmlFor="checkout-phone">Nomor Telepon / WhatsApp</Label>
                    <Input
                      id="checkout-phone"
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
                    <Label htmlFor="checkout-address">Alamat Pengiriman</Label>
                    <Textarea
                      id="checkout-address"
                      rows={3}
                      placeholder="Jalan, nomor rumah, kelurahan, kota, dan kode pos"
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
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
