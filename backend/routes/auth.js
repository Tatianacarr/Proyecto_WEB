import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { z } from "zod";
import User from "../models/User.js";
import { verificarToken } from "../middleware/auth.js";

const router = Router();
const registroSchema = z.object({
  nombres: z.string().trim().min(1, "Los nombres son obligatorios.").max(60),
  apellidos: z.string().trim().min(1, "Los apellidos son obligatorios.").max(60),
  telefono: z.string().trim().regex(/^[0-9+\s()-]{7,15}$/, "Ingresa un teléfono válido."),
  correo: z.string().trim().email("Ingresa un correo válido.").max(120),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.")
    .regex(/[A-Z]/, "Incluye al menos una mayúscula.")
    .regex(/[a-z]/, "Incluye al menos una minúscula.")
    .regex(/[0-9]/, "Incluye al menos un número.")
    .regex(/[^A-Za-z0-9]/, "Incluye al menos un símbolo.")
});

function crearTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

router.post("/registro", async (req, res) => {
  try {
    const datos = registroSchema.parse(req.body);
    const correo = datos.correo.toLowerCase();
    if (await User.findOne({ correo })) return res.status(409).json({ mensaje: "El correo electrónico ya está registrado." });

    const passwordHash = await bcrypt.hash(datos.password, 12);
    const token = crypto.randomBytes(32).toString("hex");
    const activationTokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const usuario = await User.create({
      nombres: datos.nombres, apellidos: datos.apellidos, telefono: datos.telefono,
      correo, passwordHash, activo: false, activationTokenHash,
      activationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    const transporter = crearTransporter();
    if (!transporter) {
      await User.deleteOne({ _id: usuario._id });
      return res.status(503).json({ mensaje: "El servicio de correo no está configurado. Revisa las variables SMTP del backend." });
    }
    const enlace = `${process.env.CLIENT_URL || "http://localhost:5173"}/activar?token=${token}`;
    try {
      await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: correo,
        subject: "Activa tu cuenta de Aquí Nomás",
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto"><h2>¡Bienvenido a Aquí Nomás!</h2><p>Confirma tu correo para activar tu cuenta. Este enlace vence en 24 horas.</p><p><a href="${enlace}" style="display:inline-block;padding:12px 20px;background:#286b55;color:white;text-decoration:none;border-radius:8px">Activar mi cuenta</a></p><p>Si no solicitaste esta cuenta, ignora este mensaje.</p></div>`
      });
    } catch (mailError) {
      await User.deleteOne({ _id: usuario._id });
      console.error("No se pudo enviar el correo:", mailError.message);
      return res.status(503).json({ mensaje: "No se pudo enviar el correo de activación. Verifica la configuración SMTP e inténtalo nuevamente." });
    }
    return res.status(201).json({ mensaje: "Cuenta creada. Revisa tu correo electrónico para activarla." });
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ mensaje: error.issues[0]?.message || "Datos inválidos." });
    if (error.code === 11000) return res.status(409).json({ mensaje: "El correo electrónico ya está registrado." });
    console.error("Error en registro:", error.message);
    return res.status(500).json({ mensaje: "No se pudo completar el registro." });
  }
});

router.get("/activar", async (req, res) => {
  try {
    const { token } = req.query;
    if (typeof token !== "string" || !token) return res.status(400).json({ mensaje: "El enlace de activación no es válido." });
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const usuario = await User.findOne({ activationTokenHash: tokenHash }).select("+activationTokenHash +activationExpiresAt");
    if (!usuario || !usuario.activationExpiresAt || usuario.activationExpiresAt < new Date()) {
      return res.status(400).json({ mensaje: "El enlace es inválido, ya fue utilizado o ha expirado." });
    }
    usuario.activo = true;
    usuario.activationTokenHash = undefined;
    usuario.activationExpiresAt = undefined;
    await usuario.save();
    return res.json({ mensaje: "¡Tu cuenta está activada! Ya puedes iniciar sesión." });
  } catch (error) {
    console.error("Error activando cuenta:", error.message);
    return res.status(500).json({ mensaje: "No se pudo activar la cuenta." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const correo = String(req.body.correo || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!correo || !password) return res.status(400).json({ mensaje: "Correo y contraseña son obligatorios." });
    const usuario = await User.findOne({ correo }).select("+passwordHash");
    if (!usuario || !(await bcrypt.compare(password, usuario.passwordHash))) {
      return res.status(401).json({ mensaje: "Correo o contraseña incorrectos." });
    }
    if (!usuario.activo) return res.status(403).json({ mensaje: "Debes activar tu cuenta desde el enlace enviado a tu correo." });
    const token = jwt.sign({ sub: usuario._id.toString(), correo: usuario.correo }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1h" });
    return res.json({ token, usuario: { uid: usuario._id.toString(), nombres: usuario.nombres, apellidos: usuario.apellidos, nombre: `${usuario.nombres} ${usuario.apellidos}`, correo: usuario.correo, telefono: usuario.telefono } });
  } catch (error) {
    console.error("Error en login:", error.message);
    return res.status(500).json({ mensaje: "No se pudo iniciar sesión." });
  }
});

router.get("/me", verificarToken, async (req, res) => {
  const usuario = await User.findById(req.usuario.sub).select("nombres apellidos correo telefono activo");
  if (!usuario || !usuario.activo) return res.status(401).json({ mensaje: "La cuenta no está disponible." });
  return res.json({ usuario: { uid: usuario._id.toString(), nombres: usuario.nombres, apellidos: usuario.apellidos, nombre: `${usuario.nombres} ${usuario.apellidos}`, correo: usuario.correo, telefono: usuario.telefono } });
});

router.get("/privado", verificarToken, (req, res) => res.json({ mensaje: "Acceso autorizado a la ruta protegida." }));

export default router;
