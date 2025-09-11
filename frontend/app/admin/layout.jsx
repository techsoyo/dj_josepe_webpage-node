'use client';
import AuthGate from '../../components/AuthGate.jsx';

export default function AdminLayout({ children }) {
  return (
    <AuthGate redirectTo="/admin/login">
      {children}
    </AuthGate>
  );
}
