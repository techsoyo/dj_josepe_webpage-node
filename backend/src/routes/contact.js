import express from "express";
import { validateSimpleContact } from "../middleware/validation.js";
import { strictLimiter } from "../middleware/security.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

// Cargar variables de entorno
dotenv.config();

const router = express.Router();

// Configuración de transporte para Gmail
const transporter = nodemailer.createTransport({
  service: "Gmail",
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true para puerto 465, false para otros puertos
  auth: {
    user: process.env.GMAIL_USER || "tu.correo@gmail.com", // Usar variable de entorno o valor por defecto
    pass: process.env.GMAIL_APP_PASSWORD || "tu_contraseña_de_aplicacion", // Usar contraseña de aplicación, no la contraseña normal
  },
  tls: {
    rejectUnauthorized: false // Útil en desarrollo
  }
});

// Dirección de correo destino para recibir todos los mensajes
const destinationEmail = process.env.DESTINATION_EMAIL || "contacto@dj-josepe.com";

// POST /api/contact - Enviar mensaje de contacto
router.post("/", strictLimiter, validateSimpleContact, async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Obtener IP del cliente
    const ip = req.headers["x-forwarded-for"] ||
      req.headers["x-real-ip"] ||
      req.socket.remoteAddress ||
      req.connection.remoteAddress ||
      null;

    // Preparar el correo
    const mailOptions = {
      from: `"Formulario Web DJ Josepe" <${process.env.GMAIL_USER}>`,
      to: destinationEmail,
      subject: `Nuevo mensaje de contacto de ${name}`,
      text: `Nombre: ${name}\nEmail: ${email}\nMensaje: ${message}\nIP: ${ip}`,
      html: `
        <h3>Nuevo mensaje de contacto</h3>
        <p><strong>Nombre:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Mensaje:</strong></p>
        <p>${message}</p>
        <p><small>IP: ${ip}</small></p>
      `,
      // Opcional: configurar responder a
      replyTo: email
    };

    // Si estamos en producción, enviar el correo
    if (process.env.NODE_ENV === 'production') {
      await transporter.sendMail(mailOptions);
    } else {
      // En desarrollo, solo mostrar en consola
      console.log("📧 Nuevo mensaje de contacto (simulación):");
      console.log(`De: ${name} <${email}>`);
      console.log(`Mensaje: ${message}`);
      console.log(`IP: ${ip}`);
    }

    return res.status(200).json({
      success: true,
      message: 'Mensaje enviado correctamente'
    });
  } catch (err) {
    console.error("Error al procesar mensaje de contacto:", err);
    res.status(500).json({
      error: "internal_error",
      message: "No se pudo enviar el mensaje. Por favor, inténtalo más tarde."
    });
  }
});

export default router;
