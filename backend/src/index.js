
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import galleryRouter from "./routes/gallery.js";
import contactRouter from "./routes/contact.js";

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(bodyParser.json());
app.use("/api/gallery", galleryRouter);
app.use("/api/contact", contactRouter);

// servir uploads estáticos (asegúrate de crear la carpeta)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// rutas de ejemplo
app.get("/api/events", async (req, res) => {
  const events = await prisma.event.findMany();
  res.json(events);
});

app.get("/api/posts", async (req, res) => {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  res.json(posts);
});

app.get("/api/gallery", async (req, res) => {
  const photos = await prisma.galleryPhoto.findMany({ orderBy: { createdAt: "desc" } });
  res.json(photos);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend escuchando en http://localhost:${PORT}`));