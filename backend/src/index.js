
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

// Cargar variables de entorno
dotenv.config();

// Importar rutas
import galleryRouter from "./routes/gallery.js";
import contactRouter from "./routes/contact.js";
import eventsRouter from "./routes/events.js";
import setsRouter from "./routes/sets.js";
import authRouter from "./routes/auth.js";
import blogRouter from "./routes/blog.js";
import testimonialsRouter from "./routes/testimonials.js";
import dashboardRouter from "./routes/admin/dashboard.js";

// Importar middleware de seguridad
import {
  helmetConfig,
  generalLimiter,
  sanitizeData,
  compressionConfig,
  securityLogger,
  validateContentType,
  additionalSecurityHeaders
} from "./middleware/security.js";

// Importar middleware de rendimiento
import {
  requestLogger,
  responseTimeLogger,
  cacheControl,
  staticCache,
  optimizeJsonResponse,
  paginationOptimizer,
  memoryMonitor,
  requestTimeout,
  queryOptimizer,
  healthCheck
} from "./middleware/performance.js";

const app = express();
const prisma = new PrismaClient();

// Middleware de seguridad (orden importante)
app.use(helmetConfig);
app.use(additionalSecurityHeaders);
app.use(securityLogger);
app.use(requestTimeout(30000)); // 30 segundos timeout
app.use(compressionConfig);

// Configuración de CORS mejorada
app.use(cors({
  origin: function (origin, callback) {
    // Permitir requests sin origin (mobile apps, etc.)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001', // Agregado para puerto alternativo
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001', // Agregado para puerto alternativo
      process.env.FRONTEND_URL
    ].filter(Boolean);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log('❌ CORS: Origin no permitido:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 86400 // 24 horas
}));

// Rate limiting
app.use(generalLimiter);

// Parsing y sanitización
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(sanitizeData);
app.use(validateContentType);

// Middleware de rendimiento
app.use(requestLogger);
app.use(responseTimeLogger);
app.use(memoryMonitor);
app.use(optimizeJsonResponse);
app.use(paginationOptimizer);
app.use(queryOptimizer);

// Health check optimizado
app.use(healthCheck);

// Servir archivos estáticos con cache optimizado
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", staticCache, express.static(path.join(__dirname, "..", "uploads"), {
  maxAge: '1y',
  etag: true,
  lastModified: true
}));

// Rutas de la API con cache apropiado
app.use("/api/gallery", cacheControl(300), galleryRouter); // 5 minutos cache
app.use("/api/contact", contactRouter); // Sin cache
app.use("/api/events", cacheControl(600), eventsRouter); // 10 minutos cache
app.use("/api/sets", cacheControl(3600), setsRouter); // 1 hora cache
app.use("/api/auth", authRouter); // Sin cache para autenticación
app.use("/api/blog", cacheControl(900), blogRouter); // 15 minutos cache
app.use("/api/testimonials", cacheControl(1800), testimonialsRouter); // 30 minutos cache
app.use("/api/admin/dashboard", dashboardRouter); // Sin cache para dashboard admin

// Rutas de compatibilidad (mantener para no romper frontend existente)
app.get("/api/posts", cacheControl(3600), async (req, res) => {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: req.pagination.limit,
      skip: req.pagination.offset
    });
    res.json(posts);
  } catch (err) {
    console.error("Error fetching posts:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// Middleware de manejo de errores global
app.use((err, req, res, next) => {
  console.error('🚨 Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    timestamp: new Date().toISOString()
  });

  // No exponer detalles del error en producción
  const isDevelopment = process.env.NODE_ENV === 'development';

  res.status(err.status || 500).json({
    error: isDevelopment ? err.message : 'Internal server error',
    ...(isDevelopment && { stack: err.stack })
  });
});

// Manejo de rutas no encontradas
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Route not found",
    path: req.originalUrl,
    method: req.method
  });
});

// Manejo graceful de cierre
process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🛑 SIGINT received, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Backend escuchando en http://localhost:${PORT}`);
  console.log(`📡 API disponible en http://localhost:${PORT}/api`);
  console.log(`🔒 Seguridad: Helmet, Rate Limiting, CORS configurados`);
  console.log(`⚡ Rendimiento: Compresión, Cache, Logging habilitados`);
  console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
});

// Configurar timeout del servidor
server.timeout = 30000; // 30 segundos

// Endpoint de prueba para verificar que el backend funciona
app.get('/api/test', (req, res) => {
  res.json({
    message: 'Backend funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Endpoint para verificar conexión a base de datos
app.get('/api/health', async (req, res) => {
  try {
    const prisma = new PrismaClient();
    await prisma.$connect();
    await prisma.$disconnect();

    res.json({
      status: 'OK',
      database: 'Connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      database: 'Connection failed',
      error: error.message
    });
  }
});

export default app;