import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../components/CartContext';
import { BookCover } from '../components/BookCover';
import { Button } from '../components/ui/button';
import { EmptyState } from '../components/StateViews';
import { formatIdr } from '../lib/domain';
import { SeoHead } from '../components/SeoHead';

export function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, subtotalIdr, totalCount } =
    useCart();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <SeoHead
        title="Keranjang Belanja — Toko Buku LIMENA"
        description="Tinjau buku pilihan Anda sebelum melanjutkan ke proses pemesanan dan penerbitan invoice resmi PT Lintas Menara Nalar."
        canonicalPath="/keranjang"
      />

      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">
            Toko Buku Resmi LIMENA
          </p>
          <h1 className="font-display text-4xl font-medium text-[#132A3E] mt-1">
            Keranjang Belanja ({totalCount})
          </h1>
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCart}>
            Kosongkan Keranjang
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Keranjang belanja Anda kosong"
          description="Jelajahi delapan kategori buku terkurasi dari Limena Pustaka dan mitra Limena Karya."
          actionLabel="Jelajahi Katalog Buku"
          onAction={() => navigate('/buku')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
            {items.map((item) => (
              <div
                key={item.bookId}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link to={`/buku/${item.slug}`} className="w-16 shrink-0">
                    <BookCover
                      coverUrl={item.coverUrl}
                      title={item.title}
                      authorName={item.authorName}
                      imprint={item.imprint}
                      className="rounded-sm"
                    />
                  </Link>
                  <div className="min-w-0 space-y-1">
                    <Link
                      to={`/buku/${item.slug}`}
                      className="font-display text-lg font-medium text-[#132A3E] hover:text-[#1D4ED8] block truncate"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500">{item.authorName}</p>
                    <p className="text-sm font-semibold text-[#132A3E] tabular-nums">
                      {formatIdr(item.priceIdr)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="flex items-center border border-slate-300 rounded-md">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                      aria-label={`Kurangi jumlah ${item.title}`}
                      className="h-9 w-9 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-medium tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                      aria-label={`Tambah jumlah ${item.title}`}
                      className="h-9 w-9 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="w-28 text-right text-sm font-semibold text-[#132A3E] tabular-nums">
                    {formatIdr(item.priceIdr * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.bookId)}
                    aria-label={`Hapus ${item.title}`}
                    className="h-9 w-9 rounded text-slate-400 hover:text-[#E85D4A] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 rounded-lg border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="font-display text-2xl font-medium text-[#132A3E]">
              Ringkasan Belanja
            </h2>

            <div className="space-y-2.5 text-sm border-y border-slate-200 py-4">
              <div className="flex justify-between text-slate-600">
                <span>Total Buku</span>
                <span className="tabular-nums font-medium">{totalCount} eks</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#132A3E]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatIdr(subtotalIdr)}</span>
              </div>
            </div>

            <Button
              variant="pustaka"
              size="lg"
              className="w-full"
              onClick={() => navigate('/checkout')}
            >
              <ShoppingBag className="h-4 w-4" />
              Lanjut ke Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button variant="outline" className="w-full" asChild>
              <Link to="/buku">Tambah Buku Lainnya</Link>
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}
