import React from 'react';
import { AlertCircle, BookOpen, Lock, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { useAuth } from '../context/AuthContext';

export function LoadingState({
  label = 'Memuat data dari basis data...',
  rows = 3,
}: {
  label?: string;
  rows?: number;
}) {
  return (
    <div
      className="rounded-lg border border-slate-200 bg-white p-8 space-y-4"
      aria-busy="true"
      aria-label={label}
    >
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-12 w-full rounded-md bg-slate-100 animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-10 text-center max-w-xl mx-auto">
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-[#132A3E]">
        <BookOpen className="h-5 w-5" />
      </div>
      <h3 className="font-display text-xl font-medium text-[#132A3E] mb-2">
        {title}
      </h3>
      <p className="text-sm text-slate-600 leading-relaxed mb-6">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-[#E85D4A]/40 bg-[#E85D4A]/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-[#E85D4A] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-[#132A3E]">
            Terjadi kendala saat memproses permintaan
          </p>
          <p className="text-sm text-slate-700 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Coba Lagi
        </Button>
      )}
    </div>
  );
}

export function AuthGate({
  title,
  description,
  accent = 'navy',
}: {
  title: string;
  description: string;
  accent?: 'navy' | 'pustaka' | 'karya';
}) {
  const { signIn, authError } = useAuth();
  const [busy, setBusy] = React.useState(false);

  const handleSignIn = async () => {
    setBusy(true);
    try {
      await signIn();
    } catch {
      // handled in context
    } finally {
      setBusy(false);
    }
  };

  const buttonVariant =
    accent === 'pustaka'
      ? 'pustaka'
      : accent === 'karya'
        ? 'karya'
        : 'default';

  return (
    <div className="max-w-xl mx-auto my-12 rounded-lg border border-slate-200 bg-white p-8 sm:p-10">
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-md bg-slate-100 text-[#132A3E]">
        <Lock className="h-5 w-5" />
      </div>
      <h1 className="font-display text-3xl font-medium text-[#132A3E] mb-3">
        {title}
      </h1>
      <p className="font-editorial text-base text-slate-600 leading-relaxed mb-6">
        {description}
      </p>
      {authError && (
        <div className="mb-5 rounded-md border border-[#E85D4A]/40 bg-[#E85D4A]/10 px-4 py-3 text-sm text-[#132A3E]">
          {authError}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant={buttonVariant} size="lg" asChild>
          <Link to="/login">Masuk dengan Akun LIMENA</Link>
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={handleSignIn}
          disabled={busy}
        >
          {busy ? 'Menghubungkan akun...' : 'Masuk dengan Google'}
        </Button>
      </div>
      <p className="mt-4 text-xs text-slate-500">
        Akses portal dilindungi autentikasi terenkripsi dan verifikasi server PT
        Lintas Menara Nalar.
      </p>
    </div>
  );
}
