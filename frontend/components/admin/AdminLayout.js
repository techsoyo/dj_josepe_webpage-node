'use client';

import { useAuth } from '../../hooks/useAuth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import SessionAlert from './SessionAlert';
import SessionCleaner from './SessionCleaner';

export default function AdminLayout({ children }) {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  // Manejar redirección en useEffect para evitar el error de setState durante render
  useEffect(() => {
    if (!loading && !user) {
      router.push('/admin/login');
    }
  }, [user, loading, router]);

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Cargando...</div>
      </div>
    );
  }

  if (!user) {
    return null; // No renderizar nada mientras se redirige
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Componentes de seguridad de sesión */}
      <SessionAlert />
      <SessionCleaner />

      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold text-yellow-400">Panel de Administración</h1>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-gray-800 min-h-screen border-r border-gray-700">
          <div className="p-4">
            <ul className="space-y-2">
              <li>
                <Link
                  href="/admin/dashboard"
                  className="block px-4 py-2 rounded hover:bg-gray-700 transition-colors"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/events"
                  className="block px-4 py-2 rounded hover:bg-gray-700 transition-colors"
                >
                  Eventos
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/sets"
                  className="block px-4 py-2 rounded hover:bg-gray-700 transition-colors"
                >
                  Sets
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/gallery"
                  className="block px-4 py-2 rounded hover:bg-gray-700 transition-colors"
                >
                  Galería
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/settings"
                  className="block px-4 py-2 rounded hover:bg-gray-700 transition-colors"
                >
                  Configuración
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
