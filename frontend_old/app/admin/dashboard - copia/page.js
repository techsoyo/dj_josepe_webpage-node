'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Admin dashboard page. Simple dashboard without statistics.
 */
export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    // Check authentication on client side
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (!token) {
      router.push('/admin/login');
    }
  }, [router]);

  return (
    <div className="section bg-dark text-light">
      <div className="container">
        <h1 className="text-warning mb-4">Panel de control</h1>
        <div className="card card-dark">
          <div className="card-body text-center">
            <h3 className="text-warning mb-3">¡Bienvenido al Panel de Administración!</h3>
            <p className="text-light">Has iniciado sesión correctamente.</p>
            <p className="text-muted">Utiliza el menú de navegación para gestionar tu contenido.</p>
          </div>
        </div>
      </div>
    </div>
  );
}