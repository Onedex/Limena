import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';

export interface LimenaUser {
  id: number;
  uid: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR' | 'CUSTOMER' | 'USER';
  phone: string | null;
  bio: string | null;
  bankAccount: string | null;
}

export interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  dbUser: LimenaUser | null;
  permissions: string[];
  hasPermission: (permissionCode: string) => boolean;
  isAuthenticated: boolean;
  loading: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<LimenaUser>;
  registerWithEmail: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<LimenaUser>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [dbUser, setDbUser] = useState<LimenaUser | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserProfile = async (silentOnUnauthorized = false) => {
    try {
      setAuthError(null);
      const res = await authFetch('/api/auth/session');
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Gagal menyinkronkan profil pengguna.');
      }
      const data = await res.json();
      setDbUser(data.user ?? null);
      setPermissions(Array.isArray(data.permissions) ? data.permissions : []);
    } catch (err) {
      console.error(err);
      setDbUser(null);
      setPermissions([]);
      if (!silentOnUnauthorized) {
        setAuthError(
          err instanceof Error ? err.message : 'Gagal memuat profil akun.',
        );
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await syncUserProfile(false);
      } else {
        await syncUserProfile(true);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      setAuthError(msg);
      throw err;
    }
  };

  const loginWithEmail = async (
    email: string,
    password: string,
  ): Promise<LimenaUser> => {
    setAuthError(null);
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = data.error || 'Email atau kata sandi tidak sesuai.';
      setAuthError(message);
      throw new Error(message);
    }
    setDbUser(data.user);
    await syncUserProfile(true);
    return data.user as LimenaUser;
  };

  const registerWithEmail = async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<LimenaUser> => {
    setAuthError(null);
    const res = await fetch('/api/v1/auth/register', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = data.error || 'Pendaftaran akun gagal diproses.';
      setAuthError(message);
      throw new Error(message);
    }
    setDbUser(data.user);
    await syncUserProfile(true);
    return data.user as LimenaUser;
  };

  const signOut = async () => {
    try {
      await fetch('/api/v1/auth/logout', {
        method: 'POST',
        credentials: 'include',
      }).catch(() => undefined);
    } finally {
      await logOut().catch(() => undefined);
      setDbUser(null);
      setPermissions([]);
      setFirebaseUser(null);
    }
  };

  const hasPermission = (permissionCode: string) =>
    permissions.includes(permissionCode);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        permissions,
        hasPermission,
        isAuthenticated: Boolean(firebaseUser || dbUser),
        loading,
        authError,
        signIn,
        loginWithEmail,
        registerWithEmail,
        signOut,
        refreshProfile: () => syncUserProfile(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
