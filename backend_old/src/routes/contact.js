import express from "express";
import { PrismaClient } from "@prisma/client";
import { validateContact } from "../middleware/validation.js";
import { strictLimiter } from "../middleware/security.js";

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/contact - Enviar mensaje de contacto
router.post("/", strictLimiter, validateContact, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Obtener IP del cliente
    const ip = req.headers["x-forwarded-for"] ||
      req.headers["x-real-ip"] ||
      req.socket.remoteAddress ||
      req.connection.remoteAddress ||
      null;

    // Crear mensaje de contacto
    const contactMessage = await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        subject: subject?.trim() || null,
        message: message.trim(),
        ip
      },
      select: {
        id: true,
        name: true,
        email: true,
        subject: true,
        createdAt: true
      }
    });

    // Log del mensaje recibido (sin datos sensibles)
    console.log(`📧 New contact message received:`, {
      id: contactMessage.id,
      from: contactMessage.email,
      subject: contactMessage.subject || 'No subject',
      timestamp: contactMessage.createdAt
    });

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      id: contactMessage.id
    });

  } catch (err) {
    console.error("Error saving contact message:", err);

    // No exponer detalles del error al cliente
    return res.status(500).json({
      error: "Unable to send message at this time",
      message: "Please try again later or contact us directly"
    });
  }
});

// GET /api/contact/messages - Obtener mensajes (solo para admin)
router.get("/messages", async (req, res) => {
  try {
    const { page = 1, limit = 20, unread } = req.query;
    const offset = (page - 1) * limit;

    const where = unread === 'true' ? { read: false } : {};

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: parseInt(limit),
        skip: offset,
        select: {
          id: true,
          name: true,
          email: true,
          subject: true,
          message: true,
          read: true,
          createdAt: true
        }
      }),
      prisma.contactMessage.count({ where })
    ]);

    res.json({
      messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (err) {
    console.error("Error fetching contact messages:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PUT /api/contact/messages/:id/read - Marcar mensaje como leído
router.put("/messages/:id/read", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid message ID" });
    }

    const message = await prisma.contactMessage.update({
      where: { id },
      data: { read: true },
      select: {
        id: true,
        read: true,
        updatedAt: true
      }
    });

    res.json(message);

  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Message not found" });
    }

    console.error("Error updating message:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

export default router;
