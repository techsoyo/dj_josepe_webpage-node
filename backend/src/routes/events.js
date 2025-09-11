import express from "express";
import { PrismaClient } from "@prisma/client";
import { validateEvent, validateId, validatePagination } from "../middleware/validation.js";

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/events - Obtener todos los eventos
router.get("/", validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 20, upcoming, past } = req.query;
    const offset = (page - 1) * limit;
    const now = new Date();

    // Construir filtros
    let where = { published: true };

    if (upcoming === 'true') {
      where.date = { gte: now };
    } else if (past === 'true') {
      where.date = { lt: now };
    }

    // Ejecutar consultas en paralelo para mejor rendimiento
    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy: upcoming === 'true' ? { date: 'asc' } : { date: 'desc' },
        take: parseInt(limit),
        skip: offset,
        select: {
          id: true,
          title: true,
          description: true,
          venue: true,
          address: true,
          date: true,
          time: true,
          price: true,
          ticketUrl: true,
          imageUrl: true,
          createdAt: true
        }
      }),
      prisma.event.count({ where })
    ]);

    res.json({
      events,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      meta: {
        upcoming: events.filter(e => new Date(e.date) >= now).length,
        past: events.filter(e => new Date(e.date) < now).length
      }
    });

  } catch (err) {
    console.error("Error fetching events:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/events/admin - Obtener todos los eventos (para admin)
router.get("/admin", async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        venue: true,
        address: true,
        date: true,
        time: true,
        price: true,
        ticketUrl: true,
        imageUrl: true,
        published: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.json(events);
  } catch (err) {
    console.error("Error fetching events for admin:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/events/upcoming - Obtener eventos próximos
router.get("/upcoming", async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const now = new Date();

    const events = await prisma.event.findMany({
      where: {
        published: true,
        date: { gte: now }
      },
      orderBy: { date: 'asc' },
      take: parseInt(limit),
      select: {
        id: true,
        title: true,
        description: true,
        venue: true,
        address: true,
        date: true,
        time: true,
        price: true,
        ticketUrl: true,
        imageUrl: true,
        createdAt: true
      }
    });

    res.json(events);
  } catch (err) {
    console.error("Error fetching upcoming events:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/events/:id - Obtener evento específico
router.get("/:id", validateId, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const event = await prisma.event.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        venue: true,
        address: true,
        date: true,
        time: true,
        price: true,
        ticketUrl: true,
        imageUrl: true,
        published: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    // Agregar información adicional
    const now = new Date();
    const eventDate = new Date(event.date);

    res.json({
      ...event,
      meta: {
        isUpcoming: eventDate >= now,
        isPast: eventDate < now,
        daysUntil: eventDate >= now ? Math.ceil((eventDate - now) / (1000 * 60 * 60 * 24)) : null
      }
    });

  } catch (err) {
    console.error("Error fetching event:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// POST /api/events - Crear nuevo evento
router.post("/", validateEvent, async (req, res) => {
  try {
    const { title, description, venue, address, date, time, price, ticketUrl, imageUrl } = req.body;

    const event = await prisma.event.create({
      data: {
        title: title.trim(),
        description: description?.trim(),
        venue: venue.trim(),
        address: address?.trim(),
        date: new Date(date),
        time: time?.trim(),
        price: price?.trim(),
        ticketUrl: ticketUrl?.trim(),
        imageUrl: imageUrl?.trim()
      },
      select: {
        id: true,
        title: true,
        description: true,
        venue: true,
        address: true,
        date: true,
        time: true,
        price: true,
        ticketUrl: true,
        imageUrl: true,
        published: true,
        createdAt: true
      }
    });

    console.log(`📅 New event created:`, {
      id: event.id,
      title: event.title,
      venue: event.venue,
      date: event.date
    });

    res.status(201).json(event);

  } catch (err) {
    console.error("Error creating event:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PUT /api/events/:id - Actualizar evento
router.put("/:id", validateId, validateEvent, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { title, description, venue, address, date, time, price, ticketUrl, imageUrl, published } = req.body;

    const event = await prisma.event.update({
      where: { id },
      data: {
        title: title?.trim(),
        description: description?.trim(),
        venue: venue?.trim(),
        address: address?.trim(),
        date: date ? new Date(date) : undefined,
        time: time?.trim(),
        price: price?.trim(),
        ticketUrl: ticketUrl?.trim(),
        imageUrl: imageUrl?.trim(),
        published: published !== undefined ? published : undefined
      },
      select: {
        id: true,
        title: true,
        description: true,
        venue: true,
        address: true,
        date: true,
        time: true,
        price: true,
        ticketUrl: true,
        imageUrl: true,
        published: true,
        updatedAt: true
      }
    });

    res.json(event);

  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Event not found" });
    }

    console.error("Error updating event:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// DELETE /api/events/:id - Eliminar evento
router.delete("/:id", validateId, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    await prisma.event.delete({
      where: { id }
    });

    console.log(`🗑️ Event deleted:`, { id });

    res.json({ success: true, message: "Event deleted successfully" });

  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Event not found" });
    }

    console.error("Error deleting event:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PATCH /api/events/:id/publish - Toggle published status
router.patch("/:id/publish", validateId, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { published } = req.body;

    const event = await prisma.event.update({
      where: { id },
      data: { published: Boolean(published) }
    });

    res.json(event);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Event not found" });
    }

    console.error("Error updating published status:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

export default router;

