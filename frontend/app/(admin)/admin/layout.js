// frontend/app/(admin)/layout.js
import { AuthProvider } from '../../../hooks/useAuth';
import AdminLayout from '../../../components/admin/AdminLayout';

export default function AdminRootLayout({ children }) {
  return (
    <AuthProvider>
      <AdminLayout>
        {children}
      </AdminLayout>
    </AuthProvider>
  );
}
