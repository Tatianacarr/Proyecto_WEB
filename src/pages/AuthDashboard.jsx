import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export default function AuthDashboard() {
  const { user, signOut } = useAuth();
  const [mensaje, setMensaje] = useState("Comprobando tu sesión...");
  const [autorizado, setAutorizado] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("aqui_nomas_token");
    if (!token) { setMensaje("Debes iniciar sesión para ingresar al panel."); return; }
    fetch(`${API_URL}/auth/privado`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (r) => { const data = await r.json(); if (!r.ok) throw new Error(data.mensaje || "Acceso denegado."); return data; })
      .then((data) => { setMensaje(data.mensaje); setAutorizado(true); })
      .catch((e) => setMensaje(e.message));
  }, []);

  return <main style={{ minHeight: "100vh", padding: "4rem 1.5rem", background: "var(--background, #f5f7f5)" }}>
    <section style={{ maxWidth: 760, margin: "auto", padding: "2.5rem", borderRadius: 18, background: "var(--surface, white)", boxShadow: "0 12px 40px #0001" }}>
      <h1>Aquí Nomás</h1>
      <h2>Panel de usuario</h2>
      <p>{mensaje}</p>
      {autorizado && <><p>Bienvenido, <strong>{user?.nombre || user?.displayName || user?.email}</strong>.</p><p>Tu sesión fue verificada mediante un token JWT.</p></>}
      <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
        {autorizado && <button className="btn btn--primary" onClick={async () => { await signOut(); window.location.href = "/"; }}>Cerrar sesión</button>}
        <a className="btn btn--outline-dark" href="/">Volver al sitio</a>
      </div>
    </section>
  </main>;
}
