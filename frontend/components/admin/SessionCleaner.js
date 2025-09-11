'use client';

import { useEffect } from 'react';
import authService from '../../services/authService';

export default function SessionCleaner() {
  useEffect(() => {
    // Limpiar sesión al cerrar ventana/pestaña
    const handleBeforeUnload = () => {
      // Solo limpiar si hay una sesión activa
      if (authService.getToken()) {
        console.log('🔒 Limpiando sesión al cerrar ventana');
        authService.clearSession();
      }
    };

    // Limpiar sesión al cambiar de página (opcional, más agresivo)
    const handleVisibilityChange = () => {
      if (document.hidden && authService.getToken()) {
        // Opcional: limpiar cuando se oculta la pestaña
        // authService.clearSession();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return null; // No renderiza nada
}
