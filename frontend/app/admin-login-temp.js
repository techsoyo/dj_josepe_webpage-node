'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../hooks/useAuth';
// import DebugLogin from '../../../components/debug/DebugLogin';

/**
 * Simple admin login page.  On submit it calls the authentication
 * service and, if successful, stores the token in localStorage and
 * redirects to the dashboard.  Any server side validation errors are
 * surfaced to the user.
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const { login, logout, user } = useAuth();
  const [form, setForm] = useState({ username: 'admin', password: 'admin123' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Función para limpiar sesión manualmente
  const clearSession = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('login_time');
    localStorage.removeItem('last_activity');
    window.location.reload();
  };

  const handleLogout = () => {
    logout();
    clearSession();
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    console.log('🔐 Intentando login con:', form);

    try {
      const result = await login(form);
      console.log('✅ Login exitoso, resultado:', result);

      // Verificar que el token se guardó correctamente
      const token = localStorage.getItem('auth_token');
      const user = localStorage.getItem('user');
      console.log('🔍 Token guardado:', !!token);
      console.log('🔍 Usuario guardado:', !!user);

      if (token && user) {
        console.log('🔄 Redirigiendo al dashboard...');
        router.push('/admin/dashboard');
      } else {
        throw new Error('Token o usuario no se guardaron correctamente');
      }

    } catch (err) {
      console.error('❌ Error en login:', err);
      // if the backend returns a message use it, otherwise use a generic error
      const message = err?.response?.data?.message || 'Credenciales inválidas';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#000',
      color: '#fff',
      display: 'flex',  
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {/* Alerta de sesión activa */}
      {user && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: '#ff6b35',
          color: 'white',
          padding: '1rem 2rem',
          borderRadius: '8px',
          zIndex: 1000,
          textAlign: 'center'
        }}>
          <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>
            ⚠️ Ya tienes una sesión activa
          </div>
          <button
            onClick={() => router.push('/admin/dashboard')}
            style={{
              margin: '0 10px',
              padding: '8px 16px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Ir al Dashboard
          </button>
          <button
            onClick={handleLogout}
            style={{
              margin: '0 10px',
              padding: '8px 16px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      )}

      <div style={{
        width: '100%',
        maxWidth: '400px',
        padding: '2rem',
        backgroundColor: '#1a1a1a',
        borderRadius: '8px',
        margin: '0 1rem'
      }}>
        <h1 style={{
          textAlign: 'center',
          marginBottom: '2rem',
          color: '#ffc107'
        }}>
                                                      
        </h1>
        {error && (
          <div style={{
            backgroundColor: '#dc3545',
            color: '#fff',
            padding: '0.75rem',
            borderRadius: '4px',
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="username" style={{
              display: 'block',
              marginBottom: '0.5rem',
              color: '#fff'
            }}>
              Usuario
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: '#333',
                color: '#fff',
                border: '1px solid #555',
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="password" style={{
              display: 'block',
              marginBottom: '0.5rem',
              color: '#fff'
            }}>
              Contraseña
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: '#333',
                color: '#fff',
                border: '1px solid #555',
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: loading ? '#666' : '#ffc107',
              color: '#000',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Accediendo...' : 'Acceder'}
          </button>
        </form>
      </div>

      {/* Panel de debug temporal */}
      <DebugLogin />
    </div>
  );
}