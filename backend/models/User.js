import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  nombres: { type: String, required: true, trim: true, maxlength: 60 },
  apellidos: { type: String, required: true, trim: true, maxlength: 60 },
  telefono: { type: String, required: true, trim: true },
  correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  activo: { type: Boolean, default: false },
  activationTokenHash: { type: String, select: false },
  activationExpiresAt: { type: Date, select: false }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
