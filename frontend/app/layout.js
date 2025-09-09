import './global.css';
import Script from 'next/script';
import Navbar from '../components/public/Navbar';
import Footer from '../components/public/Footer';
import AdminAccess from '../components/admin/AdminAccess';

export const metadata = {
  title: 'DJ Josepe - Sitio Oficial',
  description: 'DJ Josepe - Música electrónica profesional para eventos.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
        <AdminAccess />
      </body>
    </html>
  );
}
