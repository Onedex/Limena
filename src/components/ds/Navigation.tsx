import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';

export interface NavItem {
  to: string;
  label: string;
}

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { to: '/buku', label: 'Buku' },
  { to: '/layanan', label: 'Layanan' },
  { to: '/artikel', label: 'Artikel' },
  { to: '/program-penulis', label: 'Program Penulis' },
  { to: '/tentang-kami', label: 'Tentang Kami' },
];

export function NavigationMenu({
  items = PUBLIC_NAV_ITEMS,
  className,
}: {
  items?: NavItem[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Navigasi utama"
      className={cn('hidden lg:flex items-center gap-7', className)}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
              isActive
                ? 'text-[#132A3E] underline underline-offset-8 decoration-2 decoration-[#1D4ED8]'
                : 'text-slate-600 hover:text-[#132A3E]'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function MobileNavigation({
  open,
  onClose,
  items = PUBLIC_NAV_ITEMS,
}: {
  open: boolean;
  onClose: () => void;
  items?: NavItem[];
}) {
  const { isAuthenticated, dbUser, signOut } = useAuth();

  if (!open) return null;

  return (
    <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5 shadow-lg">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={onClose}
          className="rounded-md px-3 py-2.5 text-sm font-medium text-[#132A3E] hover:bg-slate-50 min-h-[44px] flex items-center"
        >
          {item.label}
        </Link>
      ))}
      <div className="pt-2 mt-2 border-t border-slate-100 space-y-1">
        <Link
          to="/pustaka"
          onClick={onClose}
          className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 min-h-[44px] flex items-center"
        >
          Limena Pustaka
        </Link>
        <Link
          to="/karya"
          onClick={onClose}
          className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 min-h-[44px] flex items-center"
        >
          Limena Karya
        </Link>
        <Link
          to="/kontak"
          onClick={onClose}
          className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 min-h-[44px] flex items-center"
        >
          Kontak Redaksi
        </Link>
        <Link
          to="/keranjang"
          onClick={onClose}
          className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 min-h-[44px] flex items-center"
        >
          Keranjang Belanja
        </Link>
        <Link
          to="/portal/penulis"
          onClick={onClose}
          className="rounded-md px-3 py-2 text-sm font-medium text-[#132A3E] hover:bg-slate-50 min-h-[44px] flex items-center"
        >
          Portal Penulis
        </Link>
        <Link
          to="/pelanggan"
          onClick={onClose}
          className="rounded-md px-3 py-2 text-sm font-medium text-[#132A3E] hover:bg-slate-50 min-h-[44px] flex items-center"
        >
          Portal Pelanggan
        </Link>
        <Link
          to="/admin"
          onClick={onClose}
          className="rounded-md px-3 py-2 text-sm font-medium text-[#132A3E] hover:bg-slate-50 min-h-[44px] flex items-center"
        >
          Dashboard Admin
        </Link>
      </div>
      <div className="pt-3 mt-2 border-t border-slate-200 space-y-2">
        {isAuthenticated ? (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              signOut();
              onClose();
            }}
          >
            Keluar ({dbUser?.email})
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" asChild>
              <Link to="/login" onClick={onClose}>
                Masuk
              </Link>
            </Button>
            <Button variant="pustaka" asChild>
              <Link to="/register" onClick={onClose}>
                Daftar
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function MainHeader({
  navItems = PUBLIC_NAV_ITEMS,
}: {
  navItems?: NavItem[];
}) {
  const { isAuthenticated, dbUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-[#F8F9FA]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-2xl font-semibold tracking-tight text-[#132A3E] whitespace-nowrap shrink-0"
        >
          LIMENA
        </Link>

        {/* Zone 2: Single-line Editorial Nav */}
        <NavigationMenu items={navItems} />

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:block">
            {isAuthenticated ? (
              <Button
                variant={
                  dbUser?.role === 'ADMIN' || dbUser?.role === 'EDITOR'
                    ? 'default'
                    : 'outline'
                }
                size="sm"
                onClick={() =>
                  navigate(
                    dbUser?.role === 'ADMIN' || dbUser?.role === 'EDITOR'
                      ? '/admin'
                      : dbUser?.role === 'CUSTOMER'
                        ? '/pelanggan'
                        : '/portal/penulis',
                  )
                }
              >
                {dbUser?.role === 'ADMIN' || dbUser?.role === 'EDITOR'
                  ? 'Dashboard Admin'
                  : dbUser?.name?.split(' ')[0] || 'Akun Saya'}
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link to="/login">Masuk</Link>
              </Button>
            )}
          </div>

          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-md text-[#132A3E] hover:bg-slate-200/60 cursor-pointer"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <MobileNavigation
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        items={navItems}
      />
    </header>
  );
}

export function MainFooter() {
  const { isAuthenticated, signOut } = useAuth();

  return (
    <footer className="border-t border-slate-200 bg-white mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-3">
          <p className="font-display text-2xl font-semibold text-[#132A3E]">
            LIMENA
          </p>
          <p className="font-editorial text-sm text-slate-600 max-w-md leading-relaxed">
            Platform penerbitan buku terpadu milik{' '}
            <strong className="font-semibold text-[#132A3E]">
              PT Lintas Menara Nalar
            </strong>
            . Menaungi penerbit kurasi{' '}
            <span className="font-medium text-[#1D4ED8]">Limena Pustaka</span>{' '}
            dan layanan penerbitan profesional{' '}
            <span className="font-medium text-[#0D8A6A]">Limena Karya</span>.
          </p>
          <p className="text-xs text-slate-500">
            &ldquo;Setiap gagasan punya ruang untuk tumbuh.&rdquo;
          </p>
        </div>

        <div className="lg:col-span-2 space-y-2.5 text-sm">
          <p className="font-semibold text-[#132A3E]">Publik & Katalog</p>
          <ul className="space-y-2 text-slate-600">
            <li>
              <Link to="/buku" className="hover:text-[#1D4ED8] transition-colors">
                Katalog Buku
              </Link>
            </li>
            <li>
              <Link to="/layanan" className="hover:text-[#0D8A6A] transition-colors">
                Layanan Penerbitan
              </Link>
            </li>
            <li>
              <Link to="/artikel" className="hover:text-[#1D4ED8] transition-colors">
                Artikel & Esai
              </Link>
            </li>
            <li>
              <Link to="/program-penulis" className="hover:text-[#1D4ED8] transition-colors">
                Program Penulis
              </Link>
            </li>
            <li>
              <Link to="/tentang-kami" className="hover:text-[#132A3E] transition-colors">
                Tentang Kami
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-2.5 text-sm">
          <p className="font-semibold text-[#132A3E]">Imprint & Portal</p>
          <ul className="space-y-2 text-slate-600">
            <li>
              <Link to="/pustaka" className="hover:text-[#1D4ED8] transition-colors">
                Limena Pustaka (Kurasi)
              </Link>
            </li>
            <li>
              <Link to="/karya" className="hover:text-[#0D8A6A] transition-colors">
                Limena Karya (Layanan)
              </Link>
            </li>
            <li>
              <Link to="/portal/penulis" className="hover:text-[#132A3E] transition-colors">
                Portal Penulis & Kurasi
              </Link>
            </li>
            <li>
              <Link to="/pelanggan" className="hover:text-[#132A3E] transition-colors">
                Portal Pelanggan & Invoice
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-[#132A3E] transition-colors">
                Dashboard Redaksi & Admin
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2 space-y-2.5 text-sm">
          <p className="font-semibold text-[#132A3E]">Bantuan & Akun</p>
          <ul className="space-y-2 text-slate-600">
            <li>
              <Link to="/kontak" className="hover:text-[#132A3E] transition-colors">
                Hubungi Kami
              </Link>
            </li>
            <li>
              <Link to="/keranjang" className="hover:text-[#132A3E] transition-colors">
                Keranjang Belanja
              </Link>
            </li>
            {!isAuthenticated ? (
              <>
                <li>
                  <Link to="/login" className="hover:text-[#1D4ED8] transition-colors">
                    Masuk Akun
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-[#1D4ED8] transition-colors">
                    Daftar Akun Baru
                  </Link>
                </li>
              </>
            ) : (
              <li>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="text-left text-slate-500 hover:text-[#E85D4A] cursor-pointer transition-colors"
                >
                  Keluar dari Sesi
                </button>
              </li>
            )}
            <li>
              <Link to="/design-system" className="hover:text-[#1D4ED8] transition-colors">
                Design System
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 py-5 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
        <span>
          &copy; {new Date().getFullYear()} PT Lintas Menara Nalar. Seluruh hak
          cipta dilindungi.
        </span>
        <div className="flex items-center gap-4">
          <a href="/sitemap.xml" className="hover:text-[#132A3E]">
            Sitemap XML
          </a>
          <span>Jakarta · Indonesia</span>
        </div>
      </div>
    </footer>
  );
}
