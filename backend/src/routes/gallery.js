import express from "express";
import multer from "multer";
import sharp from "sharp";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const router = express.Router();

// Carpeta de subida
const uploadDir = path.join(process.cwd(), "uploads", "gallery");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de multer (memoria, no disco)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// POST /api/gallery/upload
router.post("/upload", upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const buffer = req.file.buffer;

    // Hash para deduplicación
    const hash = crypto.createHash("sha256").update(buffer).digest("hex");

    // Verificar si ya existe
    const existing = await prisma.galleryPhoto.findUnique({ where: { hash } });
    if (existing) {
      return res.status(200).json({ message: "Photo already exists", photo: existing });
    }

    // Datos de la imagen original
    const metadata = await sharp(buffer).metadata();

    // Nombre de archivo base
    const baseName = `${hash}.webp`;
    const filePath = path.join(uploadDir, baseName);

    // Guardar versión original optimizada (webp)
    await sharp(buffer).webp({ quality: 80 }).toFile(filePath);
    const sizeOriginal = fs.statSync(filePath).size;

    // Generar medium
    const mediumName = `${hash}_m.webp`;
    const mediumPath = path.join(uploadDir, mediumName);
    await sharp(buffer).resize({ width: 1024 }).webp({ quality: 75 }).toFile(mediumPath);
    const sizeMedium = fs.statSync(mediumPath).size;

    // Generar thumb
    const thumbName = `${hash}_t.webp`;
    const thumbPath = path.join(uploadDir, thumbName);
    const thumbBuffer = await sharp(buffer).resize({ width: 300 }).webp({ quality: 70 }).toBuffer();
    fs.writeFileSync(thumbPath, thumbBuffer);
    const sizeThumb = fs.statSync(thumbPath).size;

    // DataURI del thumb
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
        title: req.body.title || null,
        description: req.body.description || null,
        isPublic: req.body.isPublic !== "false"
      }
    });

    return res.status(201).json(photo);
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Upload failed" });
  }
});

// GET /api/gallery
router.get("/", async (req, res) => {
  const photos = await prisma.galleryPhoto.findMany({
    orderBy: { createdAt: "desc" }
  });
  res.json(photos);
});

// GET /api/gallery/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const photo = await prisma.galleryPhoto.findUnique({ where: { id } });
  if (!photo) return res.status(404).json({ error: "Photo not found" });
  res.json(photo);
});

// DELETE /api/gallery/:id
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const photo = await prisma.galleryPhoto.findUnique({ where: { id } });
  if (!photo) return res.status(404).json({ error: "Photo not found" });

  // Borrar archivos físicos
  [photo.filename, photo.filename.replace(".webp", "_m.webp"), photo.filename.replace(".webp", "_t.webp")].forEach(fn => {
    const fpath = path.join(uploadDir, fn);
    if (fs.existsSync(fpath)) fs.unlinkSync(fpath);
  });

  // Borrar en la DB
  await prisma.galleryPhoto.delete({ where: { id } });
  res.json({ ok: true });
});

export default router;
