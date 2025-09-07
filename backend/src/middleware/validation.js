import { body, param, query, validationResult } from 'express-validator';

// Middleware para manejar errores de validación
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path,
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json({
      error: 'Validation failed',
      details: formattedErrors
    });
  }

  next();
};

// Validaciones para contacto
export const validateContact = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('Name can only contain letters and spaces'),

  body('email')
    .isEmail()
    .withMessage('Must be a valid email address')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email must not exceed 255 characters'),

  body('subject')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Subject must not exceed 200 characters')
    .escape(),

  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters')
    .escape(),

  handleValidationErrors
];

// Validaciones para eventos
export const validateEvent = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters')
    .escape(),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters')
    .escape(),

  body('venue')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Venue must be between 2 and 200 characters')
    .escape(),

  body('address')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Address must not exceed 300 characters')
    .escape(),

  body('date')
    .isISO8601()
    .withMessage('Date must be a valid ISO 8601 date')
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      if (date < now) {
        throw new Error('Event date cannot be in the past');
      }
      return true;
    }),

  body('time')
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Time must be in HH:MM format'),

  body('price')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Price must not exceed 50 characters')
    .escape(),

  body('ticketUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('Ticket URL must be a valid URL'),

  body('imageUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('Image URL must be a valid URL'),

  handleValidationErrors
];

// Validaciones para sets de música
export const validateMusicSet = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters')
    .escape(),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters')
    .escape(),

  body('genre')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Genre must not exceed 100 characters')
    .escape(),

  body('duration')
    .optional()
    .matches(/^([0-9]+:)?[0-5]?[0-9]:[0-5][0-9]$/)
    .withMessage('Duration must be in MM:SS or HH:MM:SS format'),

  body('releaseDate')
    .optional()
    .isISO8601()
    .withMessage('Release date must be a valid ISO 8601 date'),

  body('soundcloudUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('SoundCloud URL must be a valid URL'),

  body('mixcloudUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('Mixcloud URL must be a valid URL'),

  body('youtubeUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('YouTube URL must be a valid URL'),

  body('spotifyUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('Spotify URL must be a valid URL'),

  body('downloadUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('Download URL must be a valid URL'),

  body('imageUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('Image URL must be a valid URL'),

  body('tracks')
    .optional()
    .isArray()
    .withMessage('Tracks must be an array'),

  body('tracks.*.title')
    .if(body('tracks').exists())
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Track title must be between 1 and 200 characters')
    .escape(),

  body('tracks.*.artist')
    .if(body('tracks').exists())
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Track artist must be between 1 and 200 characters')
    .escape(),

  body('tracks.*.duration')
    .if(body('tracks').exists())
    .optional()
    .matches(/^[0-5]?[0-9]:[0-5][0-9]$/)
    .withMessage('Track duration must be in MM:SS format'),

  body('tracks.*.position')
    .if(body('tracks').exists())
    .optional()
    .isInt({ min: 1 })
    .withMessage('Track position must be a positive integer'),

  handleValidationErrors
];

// Validaciones para testimonios
export const validateTestimonial = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('Name can only contain letters and spaces'),

  body('role')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Role must not exceed 100 characters')
    .escape(),

  body('company')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Company must not exceed 100 characters')
    .escape(),

  body('content')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Content must be between 10 and 1000 characters')
    .escape(),

  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),

  body('imageUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'] })
    .withMessage('Image URL must be a valid URL'),

  handleValidationErrors
];

// Validaciones para parámetros de ID
export const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer'),

  handleValidationErrors
];

// Validaciones para paginación
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('sort')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort must be either "asc" or "desc"'),

  handleValidationErrors
];

// Validación para upload de archivos
export const validateFileUpload = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      error: 'No file uploaded'
    });
  }

  const file = req.file;
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif'
  ];

  // Validar tipo MIME
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return res.status(400).json({
      error: 'Invalid file type. Allowed types: ' + allowedMimeTypes.join(', ')
    });
  }

  // Validar tamaño (5MB máximo)
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return res.status(400).json({
      error: 'File too large. Maximum size: 5MB'
    });
  }

  // Validar nombre de archivo
  const filename = file.originalname;
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return res.status(400).json({
      error: 'Invalid filename. Only alphanumeric characters, dots, hyphens and underscores are allowed'
    });
  }

  next();
};

