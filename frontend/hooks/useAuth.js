'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Verificar token existente y si no ha expirado
    const checkAuth = () => {
      const token = authService.getToken(); // Esto ya verifica expiración
      const userData = authService.getUser();

      console.log('🔍 AuthProvider checkAuth:', { hasToken: !!token, hasUser: !!userData });

      if (token && userData) {
        setUser(userData);
        // Iniciar monitoreo si hay sesión válida
        authService.startActivityMonitoring();
      } else {
        setUser(null);
        // Solo limpiar si no estamos en proceso de login
        if (isInitialized) {
          authService.clearSession();
        }
      }
      setLoading(false);
      setIsInitialized(true);
    };

    checkAuth();
  }, []); // Sin dependencias para evitar bucle infinito

  useEffect(() => {
    // Solo verificar sesión si ya estamos inicializados y hay usuario
    if (!isInitialized || !user) return;

    // Verificar cada 60 segundos si la sesión sigue válida (aumentado de 30s)
    const sessionCheck = setInterval(() => {
      const token = authService.getToken();
      if (!token) {
        console.log('🔒 Sesión perdida, cerrando...');
        setUser(null);
      }
    }, 60000); // Aumentado a 60 segundos

    // Limpiar al unmount
    return () => {
      clearInterval(sessionCheck);
    };
  }, [user, isInitialized]); // Agregada dependencia isInitialized

  const login = async (credentials) => {
    try {
      console.log('🔐 useAuth: Iniciando login...');
      const result = await authService.login(credentials);
      const userData = authService.getUser();

      console.log('✅ useAuth: Login exitoso, actualizando estado usuario:', !!userData);
      setUser(userData);
      setIsInitialized(true);

      return result;
    } catch (error) {
      console.error('❌ useAuth: Error en login:', error);
      throw error;
    }
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    // Métodos adicionales de seguridad
    isSessionExpired: () => authService.isSessionExpired(),
    updateActivity: () => authService.updateActivity()
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
