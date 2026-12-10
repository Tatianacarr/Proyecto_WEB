const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.mensaje || "No se pudo completar la solicitud.");
  return data;
}

export const registrarUsuario = (datos) => request("/auth/registro", { method: "POST", body: JSON.stringify(datos) });
export const iniciarSesionApi = (datos) => request("/auth/login", { method: "POST", body: JSON.stringify(datos) });
export const activarCuenta = (token) => request(`/auth/activar?token=${encodeURIComponent(token)}`);
export const obtenerSesionApi = (token) => request("/auth/me", { headers: { Authorization: `Bearer ${token}` } });
