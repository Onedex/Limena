import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input, Label } from '../components/ui/primitives';
import { SeoHead } from '../components/SeoHead';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.'),
    email: z.string().trim().email('Masukkan alamat email yang valid.'),
    phone: z.string().trim().optional(),
    password: z.string().min(8, 'Kata sandi minimal 8 karakter.'),
    confirmPassword: z.string().min(8, 'Konfirmasi kata sandi wajib diisi.'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Konfirmasi kata sandi tidak cocok.',
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { registerWithEmail, signIn } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true);
    try {
      const user = await registerWithEmail({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone || undefined,
      });
      toast.success(`Akun ${user.name} berhasil dibuat.`);
      navigate('/penulis');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Pendaftaran gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <SeoHead
        title="Daftar Akun Baru — LIMENA"
        description="Buat akun LIMENA untuk mengirim naskah ke Limena Pustaka, memesan layanan Limena Karya, atau berbelanja di Toko Buku LIMENA."
        canonicalPath="/register"
      />

      <div className="rounded-lg border border-slate-200 bg-white p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-[#0D8A6A]">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-medium text-[#132A3E]">
            Daftar Akun LIMENA
          </h1>
          <p className="text-sm text-slate-600">
            Satu akun untuk mengirim naskah, memesan jasa penerbitan, dan
            melacak pesanan buku.
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="reg-name">Nama Lengkap</Label>
            <Input
              id="reg-name"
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
            <Label htmlFor="reg-email">Alamat Email</Label>
            <Input
              id="reg-email"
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
            <Label htmlFor="reg-phone">Nomor Telepon / WhatsApp (Opsional)</Label>
            <Input
              id="reg-phone"
              placeholder="0812..."
              {...form.register('phone')}
            />
          </div>

          <div>
            <Label htmlFor="reg-password">Kata Sandi</Label>
            <Input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              {...form.register('password')}
            />
            {form.formState.errors.password && (
              <p className="mt-1 text-xs text-[#E85D4A]">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="reg-confirm">Konfirmasi Kata Sandi</Label>
            <Input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Ulangi kata sandi"
              {...form.register('confirmPassword')}
            />
            {form.formState.errors.confirmPassword && (
              <p className="mt-1 text-xs text-[#E85D4A]">
                {form.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="pustaka"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? 'Mendaftarkan...' : 'Buat Akun LIMENA'}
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
          onClick={() => signIn().then(() => navigate('/penulis'))}
        >
          Daftar / Masuk dengan Google
        </Button>

        <p className="text-center text-xs text-slate-600 pt-2">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#1D4ED8] hover:underline"
          >
            Masuk sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
