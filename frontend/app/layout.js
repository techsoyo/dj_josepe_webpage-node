// app/layout.js
import "./globals.css";
import AdminAccess from "../components/AdminAccess";

export const metadata = {
  title: "DJ Josepe",
  description: "Web oficial de José Miguel Serra aka Josepe",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        {children}
        <AdminAccess />
      </body>
    </html>
  );
}
