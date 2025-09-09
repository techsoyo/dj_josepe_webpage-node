import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { body, validationResult } from "express-validator";
import { strictLimiter } from "../middleware/security.js";

const router = express.Router();
const prisma = new PrismaClient();

// Clave secreta para JWT (en producción debe estar en .env)
const JWT_SECRET = process.env.JWT_SECRET || "dj_josepe_secret_key_2024";
const JWT_EXPIRES_IN = "7d"; // 7 días

// Middleware para verificar token JWT
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Validaciones para login
const validateLogin = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters'),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];

// Validaciones para cambio de contraseña
const validatePasswordChange = [
  body('currentPassword')
    .isLength({ min: 6 })
    .withMessage('Current password is required'),

  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number'),

  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match');
      }
      return true;
    }),
];

// POST /api/auth/login - Iniciar sesión
router.post("/login", strictLimiter, validateLogin, async (req, res) => {
  try {
    console.log('🔐 Intento de login recibido:', {
      username: req.body.username,
      hasPassword: !!req.body.password,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { username, password } = req.body;

    // Buscar usuario en la base de datos
    const user = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: {
        id: true,
        username: true,
        email: true,
        password: true,
        role: true,
        isActive: true,
        lastLogin: true
      }
    });

    if (!user) {
      console.log('❌ Usuario no encontrado:', username);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log('✅ Usuario encontrado:', user.username, '- Activo:', user.isActive);

    if (!user.isActive) {
      console.log('❌ Usuario inactivo');
      return res.status(401).json({ error: 'Account is disabled' });
    }

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.password);
    console.log('🔑 Verificación de contraseña:', isValidPassword ? '✅ Correcta' : '❌ Incorrecta');

    if (!isValidPassword) {
      console.log('❌ Contraseña incorrecta para usuario:', username);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Actualizar último login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() }
    });

    // Generar JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    console.log(`🔐 User logged in:`, {
      username: user.username,
      ip: req.ip,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        lastLogin: user.lastLogin
      }
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/auth/logout - Cerrar sesión
router.post("/logout", authenticateToken, (req, res) => {
  console.log(`🔓 User logged out:`, {
    username: req.user.username,
    ip: req.ip,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, message: "Logged out successfully" });
});

// GET /api/auth/me - Obtener información del usuario actual
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });

  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/auth/change-password - Cambiar contraseña
router.put("/change-password", authenticateToken, validatePasswordChange, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;

    // Obtener usuario actual
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password: true }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verificar contraseña actual
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    // Hash de la nueva contraseña
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Actualizar contraseña
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword }
    });

    console.log(`🔑 Password changed:`, {
      username: req.user.username,
      ip: req.ip,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, message: "Password changed successfully" });

  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/auth/check - Verificar si el token es válido
router.get("/check", authenticateToken, (req, res) => {
  res.json({
    valid: true,
    user: {
      username: req.user.username,
      role: req.user.role
    }
  });
});

export default router;

