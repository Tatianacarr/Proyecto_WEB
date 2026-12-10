import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/auth.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false }));
app.get("/api/health", (_req, res) => res.json({ estado: "ok", servicio: "Aquí Nomás API" }));
app.use("/api/auth", authRoutes);
app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(500).json({ mensaje: "Error interno del servidor." });
});

const PORT = process.env.PORT || 3000;
if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error("Configura MONGODB_URI y JWT_SECRET en backend/.env");
  process.exit(1);
}
try {
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(PORT, () => console.log(`API Aquí Nomás funcionando en http://localhost:${PORT}`));
} catch (error) {
  console.error("No se pudo conectar con MongoDB:", error.message);
  process.exit(1);
}
