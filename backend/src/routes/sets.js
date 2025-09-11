import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/sets - Obtener todos los sets
router.get("/", async (req, res) => {
  try {
    const sets = await prisma.musicSet.findMany({
      where: { published: true },
      include: {
        tracks: {
          orderBy: { position: "asc" }
        }
      },
      orderBy: { createdAt: "desc" }
    });
    res.json(sets);
  } catch (err) {
    console.error("Error fetching sets:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/sets/admin - Obtener todos los sets (para admin)
router.get("/admin", async (req, res) => {
  try {
    const sets = await prisma.musicSet.findMany({
      include: {
        tracks: {
          orderBy: { position: "asc" }
        }
      },
      orderBy: { createdAt: "desc" }
    });
    res.json(sets);
  } catch (err) {
    console.error("Error fetching sets:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/sets/:id - Obtener set específico
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const set = await prisma.musicSet.findUnique({
      where: { id },
      include: {
        tracks: {
          orderBy: { position: "asc" }
        }
      }
    });

    if (!set) {
      return res.status(404).json({ error: "Set not found" });
    }

    res.json(set);
  } catch (err) {
    console.error("Error fetching set:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// POST /api/sets - Crear nuevo set
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      genre,
      duration,
      releaseDate,
      soundcloudUrl,
      mixcloudUrl,
      youtubeUrl,
      spotifyUrl,
      downloadUrl,
      imageUrl,
      tracks
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }

    const set = await prisma.musicSet.create({
      data: {
        title,
        description,
        genre,
        duration,
        releaseDate: releaseDate ? new Date(releaseDate) : null,
        soundcloudUrl,
        mixcloudUrl,
        youtubeUrl,
        spotifyUrl,
        downloadUrl,
        imageUrl,
        tracks: tracks ? {
          create: tracks.map((track, index) => ({
            title: track.title,
            artist: track.artist,
            duration: track.duration,
            position: track.position || index + 1
          }))
        } : undefined
      },
      include: {
        tracks: {
          orderBy: { position: "asc" }
        }
      }
    });

    res.status(201).json(set);
  } catch (err) {
    console.error("Error creating set:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PUT /api/sets/:id - Actualizar set
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const {
      title,
      description,
      genre,
      duration,
      releaseDate,
      soundcloudUrl,
      mixcloudUrl,
      youtubeUrl,
      spotifyUrl,
      downloadUrl,
      imageUrl,
      published,
      tracks
    } = req.body;

    // Actualizar el set
    const set = await prisma.musicSet.update({
      where: { id },
      data: {
        title,
        description,
        genre,
        duration,
        releaseDate: releaseDate ? new Date(releaseDate) : undefined,
        soundcloudUrl,
        mixcloudUrl,
        youtubeUrl,
        spotifyUrl,
        downloadUrl,
        imageUrl,
        published
      }
    });

    // Si se proporcionan tracks, actualizar la lista
    if (tracks) {
      // Eliminar tracks existentes
      await prisma.track.deleteMany({
        where: { setId: id }
      });

      // Crear nuevos tracks
      await prisma.track.createMany({
        data: tracks.map((track, index) => ({
          setId: id,
          title: track.title,
          artist: track.artist,
          duration: track.duration,
          position: track.position || index + 1
        }))
      });
    }

    // Obtener el set actualizado con tracks
    const updatedSet = await prisma.musicSet.findUnique({
      where: { id },
      include: {
        tracks: {
          orderBy: { position: "asc" }
        }
      }
    });

    res.json(updatedSet);
  } catch (err) {
    console.error("Error updating set:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// DELETE /api/sets/:id - Eliminar set
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    // Los tracks se eliminan automáticamente por la relación onDelete: Cascade
    await prisma.musicSet.delete({
      where: { id }
    });

    res.json({ ok: true });
  } catch (err) {
    console.error("Error deleting set:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PATCH /api/sets/:id/publish - Toggle published status
router.patch("/:id/publish", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { published } = req.body;

    const set = await prisma.musicSet.update({
      where: { id },
      data: { published: Boolean(published) }
    });

    res.json(set);
  } catch (err) {
    console.error("Error updating published status:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

export default router;

