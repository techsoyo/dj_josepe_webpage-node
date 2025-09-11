import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/testimonials - Obtener testimonios publicados
router.get("/", async (req, res) => {
  try {
    const { limit = 20, featured } = req.query;

    let where = { published: true };

    if (featured === 'true') {
      where.rating = { gte: 4 }; // Solo testimonios con rating >= 4
    }

    const testimonials = await prisma.testimonial.findMany({
      where,
      orderBy: [
        { rating: 'desc' },
        { createdAt: 'desc' }
      ],
      take: parseInt(limit),
      select: {
        id: true,
        name: true,
        content: true,
        rating: true,
        company: true,
        createdAt: true
      }
    });

    res.json(testimonials);
  } catch (err) {
    console.error("Error fetching testimonials:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/testimonials/admin - Obtener todos los testimonios (para admin)
router.get("/admin", async (req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        content: true,
        rating: true,
        company: true,
        published: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.json(testimonials);
  } catch (err) {
    console.error("Error fetching testimonials for admin:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/testimonials/featured - Obtener testimonios destacados
router.get("/featured", async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const testimonials = await prisma.testimonial.findMany({
      where: {
        published: true,
        rating: { gte: 4 }
      },
      orderBy: [
        { rating: 'desc' },
        { createdAt: 'desc' }
      ],
      take: parseInt(limit),
      select: {
        id: true,
        name: true,
        content: true,
        rating: true,
        company: true,
        createdAt: true
      }
    });

    res.json(testimonials);
  } catch (err) {
    console.error("Error fetching featured testimonials:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/testimonials/:id - Obtener testimonio específico
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const testimonial = await prisma.testimonial.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        content: true,
        rating: true,
        company: true,
        published: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!testimonial) {
      return res.status(404).json({ error: "Testimonial not found" });
    }

    res.json(testimonial);
  } catch (err) {
    console.error("Error fetching testimonial:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// POST /api/testimonials - Crear nuevo testimonio
router.post("/", async (req, res) => {
  try {
    const {
      name,
      email,
      content,
      rating,
      company,
      published
    } = req.body;

    if (!name || !content) {
      return res.status(400).json({
        error: "name and content are required"
      });
    }

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        error: "rating must be between 1 and 5"
      });
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        name,
        email,
        content,
        rating: rating || 5,
        company,
        published: Boolean(published)
      }
    });

    console.log(`📝 Testimonial created:`, { id: testimonial.id, name });

    res.status(201).json(testimonial);
  } catch (err) {
    console.error("Error creating testimonial:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PUT /api/testimonials/:id - Actualizar testimonio
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const {
      name,
      email,
      content,
      rating,
      company,
      published
    } = req.body;

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        error: "rating must be between 1 and 5"
      });
    }

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: {
        name,
        email,
        content,
        rating,
        company,
        published: published !== undefined ? Boolean(published) : undefined
      }
    });

    console.log(`📝 Testimonial updated:`, { id, name });

    res.json(testimonial);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Testimonial not found" });
    }

    console.error("Error updating testimonial:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// DELETE /api/testimonials/:id - Eliminar testimonio
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    await prisma.testimonial.delete({
      where: { id }
    });

    console.log(`🗑️ Testimonial deleted:`, { id });

    res.json({ success: true, message: "Testimonial deleted successfully" });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Testimonial not found" });
    }

    console.error("Error deleting testimonial:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PATCH /api/testimonials/:id/publish - Toggle published status
router.patch("/:id/publish", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { published } = req.body;

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: { published: Boolean(published) }
    });

    console.log(`📝 Testimonial publish status updated:`, { id, published });

    res.json(testimonial);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Testimonial not found" });
    }

    console.error("Error updating published status:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

export default router;
