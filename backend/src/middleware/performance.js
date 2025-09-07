import morgan from 'morgan';

// Configuración de logging con Morgan
export const requestLogger = morgan('combined', {
  // Solo log requests en producción
  skip: (req, res) => process.env.NODE_ENV === 'test',

  // Formato personalizado para desarrollo
  format: process.env.NODE_ENV === 'development'
    ? ':method :url :status :res[content-length] - :response-time ms'
    : 'combined'
});

// Middleware para medir tiempo de respuesta
export const responseTimeLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;

    // Log requests lentos (> 1 segundo)
    if (duration > 1000) {
      console.warn(`🐌 Slow request detected:`, {
        method: req.method,
        url: req.originalUrl,
        duration: `${duration}ms`,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
    }
  });

  next();
};

// Middleware para cache headers
export const cacheControl = (maxAge = 3600) => {
  return (req, res, next) => {
    // Solo aplicar cache a GET requests
    if (req.method === 'GET') {
      res.set('Cache-Control', `public, max-age=${maxAge}`);
      res.set('ETag', `"${Date.now()}"`);
    }
    next();
  };
};

// Middleware para cache de activos estáticos
export const staticCache = (req, res, next) => {
  // Cache largo para archivos estáticos
  if (req.url.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/)) {
    res.set('Cache-Control', 'public, max-age=31536000'); // 1 año
    res.set('Expires', new Date(Date.now() + 31536000000).toUTCString());
  }
  next();
};

// Middleware para optimización de JSON responses
export const optimizeJsonResponse = (req, res, next) => {
  const originalJson = res.json;

  res.json = function (data) {
    // Remover campos null/undefined para reducir tamaño
    if (typeof data === 'object' && data !== null) {
      data = removeEmptyFields(data);
    }

    // Aplicar compresión si el response es grande
    const jsonString = JSON.stringify(data);
    if (jsonString.length > 1024) {
      res.set('Content-Type', 'application/json; charset=utf-8');
    }

    return originalJson.call(this, data);
  };

  next();
};

// Función auxiliar para remover campos vacíos
function removeEmptyFields(obj) {
  if (Array.isArray(obj)) {
    return obj.map(removeEmptyFields).filter(item => item !== null && item !== undefined);
  }

  if (typeof obj === 'object' && obj !== null) {
    const cleaned = {};
    for (const [key, value] of Object.entries(obj)) {
      if (value !== null && value !== undefined && value !== '') {
        cleaned[key] = removeEmptyFields(value);
      }
    }
    return cleaned;
  }

  return obj;
}

// Middleware para paginación eficiente
export const paginationOptimizer = (req, res, next) => {
  // Establecer límites por defecto para paginación
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 20, 100); // Máximo 100 items
  const offset = (page - 1) * limit;

  // Agregar parámetros de paginación al request
  req.pagination = {
    page,
    limit,
    offset
  };

  next();
};

// Middleware para monitoreo de memoria
export const memoryMonitor = (req, res, next) => {
  const memUsage = process.memoryUsage();

  // Log si el uso de memoria es alto (> 100MB)
  if (memUsage.heapUsed > 100 * 1024 * 1024) {
    console.warn(`⚠️ High memory usage detected:`, {
      heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
      external: `${Math.round(memUsage.external / 1024 / 1024)}MB`,
      rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`
    });
  }

  next();
};

// Middleware para timeout de requests
export const requestTimeout = (timeout = 30000) => {
  return (req, res, next) => {
    // Establecer timeout para el request
    req.setTimeout(timeout, () => {
      if (!res.headersSent) {
        res.status(408).json({
          error: 'Request timeout',
          message: 'The request took too long to process'
        });
      }
    });

    next();
  };
};

// Middleware para optimización de queries de base de datos
export const queryOptimizer = (req, res, next) => {
  // Agregar campos de optimización para Prisma
  req.queryOptions = {
    // Incluir solo campos necesarios por defecto
    select: req.query.fields ?
      req.query.fields.split(',').reduce((acc, field) => {
        acc[field.trim()] = true;
        return acc;
      }, {}) : undefined,

    // Ordenamiento
    orderBy: req.query.sort ? {
      [req.query.sortBy || 'createdAt']: req.query.sort
    } : { createdAt: 'desc' }
  };

  next();
};

// Middleware para health check optimizado
export const healthCheck = (req, res, next) => {
  if (req.path === '/api/health') {
    const healthData = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
      },
      version: process.env.npm_package_version || '1.0.0'
    };

    res.set('Cache-Control', 'no-cache');
    return res.json(healthData);
  }

  next();
};

