/**
 * @type {import('next').NextConfig}
 *
 * This configuration enables the new app directory and
 * explicitly allows images to be served from any origin.
 */
const nextConfig = {
  reactStrictMode: true,
  // Configuración de imágenes con dominios específicos
  images: {
    domains: [
      'localhost',
      'djjosepe.com',
      'www.djjosepe.com',
      // Añadir otros dominios específicos según sea necesario
    ],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
  },

  // Headers de seguridad
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },

  // Content Security Policy
  async rewrites() {
    return [];
  },

  // Configuración de compilación
  compiler: {
    // Remover console.log en producción
    removeConsole: process.env.NODE_ENV === 'production',
  },

  // Extensiones de página
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],

  // Configuración de output
  output: 'standalone',

  // Especificar la raíz del workspace
  outputFileTracingRoot: require('path').join(__dirname, '../'),

  // Configuración experimental
  experimental: {
    // Optimizaciones de rendimiento
    optimizeCss: true,
    scrollRestoration: true,
  },

  // Variables de entorno públicas
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
};

module.exports = nextConfig;