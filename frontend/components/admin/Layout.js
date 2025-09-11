'use client';
import AuthGate from '../../components/AuthGate.jsx';
// Si ya usas AuthProvider, descomenta la siguiente línea y envuelve <AuthGate>:
// import { AuthProvider } from '../../hooks/useAuth.js';

export default function AdminLayout({ children }) {
  return (
    // <AuthProvider>
    <AuthGate redirectTo="/admin/login">
      {children}
    </AuthGate>
    // </AuthProvider>
  );
}
