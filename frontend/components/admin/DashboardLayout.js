'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/admin/dashboard/sets', label: 'Sets', icon: '🎵' },
    { href: '/admin/dashboard/eventos', label: 'Eventos', icon: '📅' },
    { href: '/admin/dashboard/testimonios', label: 'Testimonios', icon: '💬' },
    { href: '/admin/dashboard/galeria', label: 'Galería', icon: '🖼️' },
    { href: '/admin/dashboard/contacto', label: 'Contactos', icon: '✉️' },
    { href: '/admin/dashboard/configuracion', label: 'Configuración', icon: '⚙️' },
  ];

  const isActive = (href) => pathname === href || pathname.startsWith(href + '/');

  return (
    <div className="admin-layout bg-dark text-light min-vh-100">
      {/* Header */}
      <header className="admin-header bg-black border-bottom border-warning">
        <div className="container-fluid px-4">
          <div className="d-flex justify-content-between align-items-center py-3">
            <div className="d-flex align-items-center">
              <button
                className="btn btn-outline-warning d-lg-none me-3"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                ☰
              </button>
              <h1 className="h4 mb-0 text-warning">Panel de Administración</h1>
            </div>
            <div className="d-flex align-items-center">
              <span className="me-3">Admin</span>
              <Link href="/admin/logout" className="btn btn-outline-warning btn-sm">
                Cerrar Sesión
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="d-flex">
        {/* Sidebar */}
        <aside className={`admin-sidebar bg-black border-end border-warning ${sidebarOpen ? 'show' : ''}`}>
          <nav className="nav flex-column p-3">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link d-flex align-items-center py-3 px-3 mb-2 rounded ${isActive(item.href)
                    ? 'bg-warning text-black'
                    : 'text-light hover-warning'
                  }`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="me-3">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="admin-main flex-grow-1 p-4">
          {children}
        </main>
      </div>

      <style jsx>{`
        .admin-layout {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        .admin-sidebar {
          width: 250px;
          height: calc(100vh - 80px);
          position: fixed;
          top: 80px;
          left: -250px;
          transition: left 0.3s ease;
          z-index: 1000;
        }
        
        .admin-sidebar.show {
          left: 0;
        }
        
        @media (min-width: 992px) {
          .admin-sidebar {
            position: static;
            left: 0;
            height: auto;
          }
          
          .admin-main {
            margin-left: 0;
          }
        }
        
        .hover-warning:hover {
          background-color: rgba(255, 193, 7, 0.1) !important;
        }
        
        .admin-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1001;
          height: 80px;
        }
        
        .admin-main {
          margin-top: 80px;
        }
        
        @media (max-width: 991px) {
          .admin-main {
            margin-left: 0;
          }
        }
      `}</style>
    </div>
  );
}
