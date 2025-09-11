'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function SessionAlert() {
  const { isSessionExpired, user } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!user) return;

    const checkSession = () => {
      if (typeof window === 'undefined') return;

      const lastActivity = localStorage.getItem('last_activity');
      if (lastActivity) {
        const timeSinceActivity = Date.now() - parseInt(lastActivity);
        const sessionTimeout = 30 * 60 * 1000; // 30 minutos
        const warningTime = 5 * 60 * 1000; // 5 minutos antes

        const timeUntilExpiry = sessionTimeout - timeSinceActivity;

        if (timeUntilExpiry <= warningTime && timeUntilExpiry > 0) {
          setShowWarning(true);
          setTimeLeft(Math.ceil(timeUntilExpiry / 60000)); // minutos
        } else {
          setShowWarning(false);
        }
      }
    };

    // Verificar cada minuto
    const interval = setInterval(checkSession, 60000);
    checkSession(); // Verificar inmediatamente

    return () => clearInterval(interval);
  }, [user]);

  if (!showWarning) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      backgroundColor: '#ff6b35',
      color: 'white',
      padding: '1rem',
      borderRadius: '8px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      zIndex: 9999,
      maxWidth: '300px'
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
        ⚠️ Sesión expirando
      </div>
      <div style={{ fontSize: '0.9rem' }}>
        Tu sesión expirará en {timeLeft} minuto{timeLeft !== 1 ? 's' : ''}.
        Realiza alguna acción para mantenerla activa.
      </div>
    </div>
  );
}
