'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import authService from '../../services/authService';

/**
 * Componente para acceso discreto al panel de administración
 * Se activa con la combinación de teclas Ctrl + Shift + A
 */
export default function AdminAccess() {
  const router = useRouter();
  const [showButton, setShowButton] = useState(false);
  const [keySequence, setKeySequence] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Verificar si el usuario ya está autenticado
  useEffect(() => {
    const token = authService.getToken();
    setIsAuthenticated(!!token);
  }, []);

  // Manejar combinación de teclas
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Combinación: Ctrl + Alt + ñ
      if (event.ctrlKey && event.altKey && (event.key === 'ñ' || event.key === 'Ñ')) {
        event.preventDefault();
        setShowButton(true);

        // Auto-ocultar después de 10 segundos
        setTimeout(() => {
          setShowButton(false);
        }, 10000);

        return;
      }

      // Secuencia alternativa: "admin" (para móviles)
      // Solo activar si no estamos en un campo de contraseña u otros campos sensibles
      // Solo activar si no estamos en un campo de contraseña u otros campos sensibles
      const activeElement = document.activeElement;
      const isSensitiveField = activeElement && (
        activeElement.type === 'password' ||
        activeElement.type === 'email' ||
        activeElement.tagName === 'INPUT' && activeElement.getAttribute('type') === 'password'
      );

      if (!isSensitiveField) {
        const newSequence = [...keySequence, event.key.toLowerCase()].slice(-5);
        setKeySequence(newSequence);

        if (newSequence.join('') === 'admin') {
          setShowButton(true);
          setKeySequence([]);

          // Auto-ocultar después de 10 segundos
          setTimeout(() => {
            setShowButton(false);
          }, 10000);
        }
      }
    };

    // Limpiar secuencia después de 3 segundos de inactividad
    const clearSequence = setTimeout(() => {
      setKeySequence([]);
    }, 3000);

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      clearTimeout(clearSequence);
    };
  }, [keySequence]);

  const handleAdminAccess = () => {
    if (isAuthenticated) {
      router.push('/admin/dashboard');
    } else {
      router.push('/admin/login');
    }
    setShowButton(false);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      setIsAuthenticated(false);
      setShowButton(false);
      // Opcional: mostrar notificación de logout exitoso
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  // No mostrar nada si no se ha activado
  if (!showButton) {
    return null;
  }

  return (
    <>
      {/* Overlay semi-transparente */}
      <div
        className="admin-access-overlay"
        onClick={() => setShowButton(false)}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
          zIndex: 9998,
          backdropFilter: 'blur(2px)'
        }}
      />

      {/* Botón flotante de acceso */}
      <div
        className="admin-access-button"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 9999,
          backgroundColor: '#1a1a1a',
          border: '2px solid #ffc107',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
          animation: 'fadeInScale 0.3s ease-out'
        }}
      >
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <div style={{ marginBottom: '15px' }}>
            <span style={{
              fontSize: '24px',
              color: '#ffc107',
              display: 'block',
              marginBottom: '8px'
            }}>
              🔐
            </span>
            <h3 style={{
              margin: 0,
              fontSize: '18px',
              color: '#ffc107'
            }}>
              Panel de Administración
            </h3>
          </div>

          {isAuthenticated ? (
            <div>
              <p style={{
                margin: '0 0 15px 0',
                fontSize: '14px',
                color: '#ccc'
              }}>
                Sesión activa como: {authService.getUser()?.username || 'Admin'}
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button
                  onClick={handleAdminAccess}
                  style={{
                    backgroundColor: '#ffc107',
                    color: '#000',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}
                >
                  Ir al Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  style={{
                    backgroundColor: 'transparent',
                    color: '#ffc107',
                    border: '1px solid #ffc107',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p style={{
                margin: '0 0 15px 0',
                fontSize: '14px',
                color: '#ccc'
              }}>
                Accede al panel de control
              </p>
              <button
                onClick={handleAdminAccess}
                style={{
                  backgroundColor: '#ffc107',
                  color: '#000',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  width: '100%'
                }}
              >
                Iniciar Sesión
              </button>
            </div>
          )}

          <div style={{
            marginTop: '15px',
            fontSize: '12px',
            color: '#666',
            borderTop: '1px solid #333',
            paddingTop: '10px'
          }}>
            <p style={{ margin: 0 }}>
              💡 <strong>Acceso rápido:</strong> Ctrl + Shift + A
            </p>
            <p style={{ margin: '5px 0 0 0' }}>
              📱 <strong>Móvil:</strong> Escribe "admin" (excepto en campos de contraseña)
            </p>
          </div>
        </div>
      </div>

      {/* Estilos CSS en línea para la animación */}
      <style jsx>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
          }
          to {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
        }
        
        .admin-access-button:hover {
          transform: translate(-50%, -50%) scale(1.02);
          transition: transform 0.2s ease;
        }
        
        .admin-access-button button:hover {
          transform: translateY(-1px);
          transition: transform 0.2s ease;
        }
      `}</style>
    </>
  );
}

