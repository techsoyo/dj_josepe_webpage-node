'use client';
import { useRouter } from 'next/navigation';
import AuthGate from '../../../components/AuthGate.jsx';
import authService from '../../../services/authService.js';
import '../../../styles/admin-dashboard.css';

export default function Dashboard() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      authService.logout();
      await router.replace('/admin/login');
    } catch (error) {
      console.error('Error during logout:', error);
      authService.logout();
      window.location.replace('/admin/login');
    }
  };

  return (
    <AuthGate>
      <div className="dashboard-container">
        <header className="dashboard-header">
          <h1>Dashboard Administrativo</h1>
          <div className="user-info">
            <span>Bienvenido, Josepe</span>
            <button onClick={handleLogout} className="logout-btn">
              Cerrar Sesión
            </button>
          </div>
        </header>

        <div className="dashboard-grid">
          {/* Enlaces de Administración */}
          <section className="admin-links-section">
            <h2>Administración</h2>
            <div className="admin-links">
              <a href="/admin/events" className="admin-link">
                📅 Gestionar Eventos
              </a>
              <a href="/admin/sets" className="admin-link">
                🎵 Gestionar Sets
              </a>
              <a href="/admin/gallery" className="admin-link">
                🖼️ Gestionar Galería
              </a>
              <a href="/admin/contacts" className="admin-link">
                📧 Ver Contactos
              </a>
              <a href="/admin/settings" className="admin-link">
                ⚙️ Configuración
              </a>
            </div>
          </section>
        </div>
      </div>
    </AuthGate>
  );
}

