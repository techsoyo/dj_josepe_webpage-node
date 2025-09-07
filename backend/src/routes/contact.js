import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

router.post("/", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // validaciones básicas
    if (!name || !email || !message) {
      return res.status(400).json({ error: "name, email and message are required" });
    }

    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || null;

    const rec = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject: subject || null,
        message,
        ip
      }
    });

    return res.status(201).json({ ok: true, id: rec.id });
  } catch (err) {
    console.error("Error saving contact message:", err);
    return res.status(500).json({ error: "internal_error" });
  }
});

export default router;
