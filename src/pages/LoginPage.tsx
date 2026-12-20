import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input, Label } from '../components/ui/primitives';
import { SeoHead } from '../components/SeoHead';

const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid.'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { loginWithEmail, signIn, isAuthenticated, dbUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = searchParams.get('redirect');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const resolveDestination = (role?: string) => {
    if (redirectTo) return redirectTo;
    if (role === 'ADMIN' || role === 'EDITOR') return '/admin';
    if (role === 'CUSTOMER') return '/pelanggan';
    return '/penulis';
  };

  const handleEmailLogin = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const user = await loginWithEmail(values.email, values.password);
      toast.success(`Selamat datang kembali, ${user.name}.`);
      navigate(resolveDestination(user.role));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal masuk.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    try {
      await signIn();
      navigate(redirectTo || '/penulis');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Gagal masuk dengan Google.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <SeoHead
        title="Masuk Akun — LIMENA"
        description="Masuk ke akun LIMENA Anda untuk mengakses Portal Penulis, Portal Layanan Pelanggan, serta riwayat pembelian toko buku."
        canonicalPath="/login"
      />

      <div className="rounded-lg border border-slate-200 bg-white p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-[#132A3E]">
            <LogIn className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-medium text-[#132A3E]">
            Masuk ke Ekosistem LIMENA
          </h1>
          <p className="text-sm text-slate-600">
            Akses Portal Penulis, pemesanan layanan Limena Karya, dan riwayat
            transaksi toko buku resmi.
          </p>
        </div>

        {isAuthenticated && dbUser ? (
          <div className="rounded-md border border-slate-200 bg-[#F8F9FA] p-4 space-y-3">
            <p className="text-sm text-slate-700">
              Anda sudah masuk sebagai <strong>{dbUser.name}</strong> ({dbUser.email}).
            </p>
            <Button
              variant="pustaka"
              className="w-full"
              onClick={() => navigate(resolveDestination(dbUser.role))}
            >
              Lanjutkan ke Portal
            </Button>
          </div>
        ) : (
          <>
            <form
              onSubmit={form.handleSubmit(handleEmailLogin)}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="login-email">Alamat Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@email.com"
                  {...form.register('email')}
                />
                {form.formState.errors.email && (
                  <p className="mt-1 text-xs text-[#E85D4A]">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="login-password">Kata Sandi</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Minimal 6 karakter"
                  {...form.register('password')}
                />
                {form.formState.errors.password && (
                  <p className="mt-1 text-xs text-[#E85D4A]">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="pustaka"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? 'Memproses...' : 'Masuk dengan Email'}
              </Button>
            </form>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400">atau</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={submitting}
              onClick={handleGoogleLogin}
            >
              Masuk dengan Akun Google
            </Button>

            <p className="text-center text-xs text-slate-600 pt-2">
              Belum memiliki akun?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#1D4ED8] hover:underline"
              >
                Daftar akun baru
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
