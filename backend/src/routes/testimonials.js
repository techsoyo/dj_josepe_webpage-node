import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/testimonials - Obtener todos los testimonios
router.get("/", async (req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" }
    });
    res.json(testimonials);
  } catch (err) {
    console.error("Error fetching testimonials:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/testimonials/:id - Obtener testimonio específico
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const testimonial = await prisma.testimonial.findUnique({
      where: { id }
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
    const { name, role, company, content, rating, imageUrl } = req.body;

    if (!name || !content) {
      return res.status(400).json({ error: "name and content are required" });
    }

    // Validar rating si se proporciona
    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ error: "rating must be between 1 and 5" });
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        name,
        role,
        company,
        content,
        rating,
        imageUrl
      }
    });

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
    const { name, role, company, content, rating, imageUrl, published } = req.body;

    // Validar rating si se proporciona
    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ error: "rating must be between 1 and 5" });
    }

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: {
        name,
        role,
        company,
        content,
        rating,
        imageUrl,
        published
      }
    });

    res.json(testimonial);
  } catch (err) {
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

    res.json({ ok: true });
  } catch (err) {
    console.error("Error deleting testimonial:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

export default router;

