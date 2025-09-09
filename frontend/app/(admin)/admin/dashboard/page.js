'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Admin dashboard page. Simple dashboard without statistics.
 */
export default function DashboardPage() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // Check authentication on client side
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (!token) {
      router.push('/admin/login');
    }
  }, [router]);

  if (!isClient) {
    return null; // Prevent SSR issues
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-yellow-400">Panel de control</h1>
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-yellow-400 mb-4">¡Bienvenido al Panel de Administración!</h3>
            <p className="text-gray-300 mb-2">Has iniciado sesión correctamente.</p>
            <p className="text-gray-500">Utiliza el menú de navegación para gestionar tu contenido.</p>
          </div>
        </div>
      </div>
    </div>
  );
}