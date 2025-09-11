'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import authService from '../services/authService.js';

// Simple client-only guard to wrap protected pages in App Router.
// Prevents redirect loop by waiting for hydration and checking token once.
export default function AuthGate({ children, redirectTo = '/admin/login' }) {
  const [hydrated, setHydrated] = useState(false);
  const [ok, setOk] = useState(false);
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    setHydrated(true);
    const token = authService.getToken();
    if (!token) {
      if (path !== redirectTo) router.replace(redirectTo);
      return;
    }
    setOk(true);
  }, [path, redirectTo, router]);

  if (!hydrated) return null;
  if (!ok && path !== redirectTo) return null;

  return <>{children}</>;
}
