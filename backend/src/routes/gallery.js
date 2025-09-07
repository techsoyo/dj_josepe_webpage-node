import express from "express";
import multer from "multer";
import sharp from "sharp";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { validateId, validatePagination, validateFileUpload } from "../middleware/validation.js";
import { uploadLimiter } from "../middleware/security.js";

const prisma = new PrismaClient();
const router = express.Router();

// Carpeta de subida
const uploadDir = path.join(process.cwd(), "uploads", "gallery");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de multer (memoria, no disco)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB máximo
    files: 1 // Solo un archivo por request
  },
  fileFilter: (req, file, cb) => {
    // Validar tipo MIME
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/gif'
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, WebP and GIF are allowed.'), false);
    }
  }
});

// POST /api/gallery/upload
router.post("/upload", uploadLimiter, upload.single("photo"), validateFileUpload, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const buffer = req.file.buffer;
    const originalName = req.file.originalname;

    // Hash para deduplicación
    const hash = crypto.createHash("sha256").update(buffer).digest("hex");

    // Verificar si ya existe
    const existing = await prisma.galleryPhoto.findUnique({ where: { hash } });
    if (existing) {
      return res.status(200).json({
        message: "Photo already exists",
        photo: existing,
        duplicate: true
      });
    }

    // Datos de la imagen original
    const metadata = await sharp(buffer).metadata();

    // Validar dimensiones mínimas
    if (metadata.width < 100 || metadata.height < 100) {
      return res.status(400).json({
        error: "Image too small. Minimum dimensions: 100x100 pixels"
      });
    }

    // Nombre de archivo base
    const baseName = `${hash}.webp`;
    const filePath = path.join(uploadDir, baseName);

    // Procesar y guardar versión original optimizada (webp)
    const optimizedBuffer = await sharp(buffer)
      .webp({ quality: 80, effort: 4 })
      .toBuffer();

    fs.writeFileSync(filePath, optimizedBuffer);
    const sizeOriginal = optimizedBuffer.length;

    // Generar medium (1024px max)
    const mediumName = `${hash}_m.webp`;
    const mediumPath = path.join(uploadDir, mediumName);
    const mediumBuffer = await sharp(buffer)
      .resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 75, effort: 4 })
      .toBuffer();

    fs.writeFileSync(mediumPath, mediumBuffer);
    const sizeMedium = mediumBuffer.length;

    // Generar thumb (300px max)
    const thumbName = `${hash}_t.webp`;
    const thumbPath = path.join(uploadDir, thumbName);
    const thumbBuffer = await sharp(buffer)
      .resize({ width: 300, height: 300, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 70, effort: 4 })
      .toBuffer();

    fs.writeFileSync(thumbPath, thumbBuffer);
    const sizeThumb = thumbBuffer.length;

    // DataURI del thumb para preview inmediato
    const thumbDataUri = `data:image/webp;base64,${thumbBuffer.toString("base64")}`;

    // Guardar en la DB
    const photo = await prisma.galleryPhoto.create({
      data: {
        filename: baseName,
        path: `/uploads/gallery/${baseName}`,
        hash,
        mime: "image/webp",
        width: metadata.width || null,
        height: metadata.height || null,
        sizeOriginal,
        sizeMedium,
        sizeThumb,
        thumbDataUri,
        title: req.body.title?.trim() || null,
        description: req.body.description?.trim() || null,
        isPublic: req.body.isPublic !== "false"
      },
      select: {
        id: true,
        filename: true,
        path: true,
        title: true,
        description: true,
        width: true,
        height: true,
        sizeOriginal: true,
        thumbDataUri: true,
        isPublic: true,
        createdAt: true
      }
    });

    console.log(`📸 New photo uploaded:`, {
      id: photo.id,
      filename: photo.filename,
      size: `${Math.round(sizeOriginal / 1024)}KB`,
      dimensions: `${metadata.width}x${metadata.height}`
    });

    return res.status(201).json({
      success: true,
      photo,
      meta: {
        originalName,
        processedSizes: {
          original: sizeOriginal,
          medium: sizeMedium,
          thumb: sizeThumb
        }
      }
    });

  } catch (err) {
    console.error("Upload error:", err);

    // Limpiar archivos si hubo error
    const hash = req.file ? crypto.createHash("sha256").update(req.file.buffer).digest("hex") : null;
    if (hash) {
      [
        `${hash}.webp`,
        `${hash}_m.webp`,
        `${hash}_t.webp`
      ].forEach(filename => {
        const filepath = path.join(uploadDir, filename);
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
      });
    }

    res.status(500).json({
      error: "Upload failed",
      message: "Please try again with a different image"
    });
  }
});

// GET /api/gallery
router.get("/", validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 20, public_only } = req.query;
    const offset = (page - 1) * limit;

    const where = public_only === 'true' ? { isPublic: true } : {};

    const [photos, total] = await Promise.all([
      prisma.galleryPhoto.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: parseInt(limit),
        skip: offset,
        select: {
          id: true,
          filename: true,
          path: true,
          title: true,
          description: true,
          width: true,
          height: true,
          thumbDataUri: true,
          isPublic: true,
          createdAt: true
        }
      }),
      prisma.galleryPhoto.count({ where })
    ]);

    res.json({
      photos,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (err) {
    console.error("Error fetching gallery:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/gallery/:id
router.get("/:id", validateId, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const photo = await prisma.galleryPhoto.findUnique({
      where: { id },
      select: {
        id: true,
        filename: true,
        path: true,
        title: true,
        description: true,
        width: true,
        height: true,
        sizeOriginal: true,
        sizeMedium: true,
        sizeThumb: true,
        thumbDataUri: true,
        isPublic: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!photo) {
      return res.status(404).json({ error: "Photo not found" });
    }

    // Agregar URLs de diferentes tamaños
    const baseUrl = `/uploads/gallery`;
    const baseName = photo.filename.replace('.webp', '');

    res.json({
      ...photo,
      urls: {
        original: `${baseUrl}/${photo.filename}`,
        medium: `${baseUrl}/${baseName}_m.webp`,
        thumb: `${baseUrl}/${baseName}_t.webp`
      }
    });

  } catch (err) {
    console.error("Error fetching photo:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PUT /api/gallery/:id - Actualizar metadatos de foto
router.put("/:id", validateId, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { title, description, isPublic } = req.body;

    const photo = await prisma.galleryPhoto.update({
      where: { id },
      data: {
        title: title?.trim() || null,
        description: description?.trim() || null,
        isPublic: isPublic !== undefined ? Boolean(isPublic) : undefined
      },
      select: {
        id: true,
        title: true,
        description: true,
        isPublic: true,
        updatedAt: true
      }
    });

    res.json(photo);

  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Photo not found" });
    }

    console.error("Error updating photo:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// DELETE /api/gallery/:id
router.delete("/:id", validateId, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const photo = await prisma.galleryPhoto.findUnique({ where: { id } });
    if (!photo) {
      return res.status(404).json({ error: "Photo not found" });
    }

    // Borrar archivos físicos
    const baseName = photo.filename.replace('.webp', '');
    const filesToDelete = [
      photo.filename,
      `${baseName}_m.webp`,
      `${baseName}_t.webp`
    ];

    filesToDelete.forEach(filename => {
      const filepath = path.join(uploadDir, filename);
      if (fs.existsSync(filepath)) {
        try {
          fs.unlinkSync(filepath);
        } catch (fileErr) {
          console.warn(`Warning: Could not delete file ${filename}:`, fileErr.message);
        }
      }
    });

    // Borrar en la DB
    await prisma.galleryPhoto.delete({ where: { id } });

    console.log(`🗑️ Photo deleted:`, {
      id: photo.id,
      filename: photo.filename
    });

    res.json({
      success: true,
      message: "Photo deleted successfully"
    });

  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Photo not found" });
    }

    console.error("Error deleting photo:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

export default router;
