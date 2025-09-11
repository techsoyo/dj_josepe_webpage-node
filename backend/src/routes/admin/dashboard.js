import express from 'express';
import { PrismaClient } from '@prisma/client';
import { adminAuth } from '../../middleware/adminAuth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Aplicar middleware de autenticación admin a todas las rutas
router.use(adminAuth);

export default router;