import './globals.css';
import Script from 'next/script';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AdminAccess from '../components/AdminAccess';

export const metadata = {
  title: 'DJ Josepe - Sitio Oficial',
  description: 'DJ Josepe - Música electrónica profesional para eventos.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
};

/**
 * Root layout for the Next.js application.  This layout wraps every page
 * with a consistent navbar and footer.  It also includes the required
 * third‑party scripts (Bootstrap and FontAwesome) to provide styling
 * similar to the original Vue project.
 * 
 * Includes AdminAccess component for discrete admin panel access via
 * keyboard shortcuts (Ctrl + Shift + A) or typing "admin".
 */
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