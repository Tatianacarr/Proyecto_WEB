import { useEffect, useState } from "react";
import { activarCuenta } from "../services/authApi";

export default function ActivationPage() {
  const [estado, setEstado] = useState({ cargando: true, mensaje: "Verificando el enlace...", ok: false });
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) { setEstado({ cargando: false, mensaje: "El enlace de activación no es válido.", ok: false }); return; }
    activarCuenta(token).then((r) => setEstado({ cargando: false, mensaje: r.mensaje, ok: true }))
      .catch((e) => setEstado({ cargando: false, mensaje: e.message, ok: false }));
  }, []);
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem", background: "var(--background, #f5f7f5)" }}>
    <section style={{ maxWidth: 520, width: "100%", padding: "2.5rem", borderRadius: 18, background: "var(--surface, white)", textAlign: "center", boxShadow: "0 12px 40px #0001" }}>
      <h1 style={{ marginBottom: 12 }}>Aquí Nomás</h1><h2>{estado.cargando ? "Activando cuenta" : estado.ok ? "¡Cuenta activada!" : "No se pudo activar"}</h2>
      <p>{estado.mensaje}</p>
      {!estado.cargando && <a href="/" className="btn btn--primary" style={{ display: "inline-block", marginTop: 18, textDecoration: "none" }}>Volver al inicio e iniciar sesión</a>}
    </section>
  </main>;
}
