
import { createContext, useContext, useEffect, useState } from "react";
import { obtenerSesionApi } from "../services/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [apiSession, setApiSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verificarSesion() {
      const token = localStorage.getItem("aqui_nomas_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const resultado = await obtenerSesionApi(token);
        const usuario = resultado.usuario;

        setApiSession({
          ...usuario,
          email: usuario.correo,
          displayName: usuario.nombre || usuario.nombres
        });
      } catch (error) {
        localStorage.removeItem("aqui_nomas_token");
        setApiSession(null);
      } finally {
        setLoading(false);
      }
    }

    verificarSesion();
  }, []);

  function establecerSesionApi(token, usuario) {
    localStorage.setItem("aqui_nomas_token", token);

    setApiSession({
      ...usuario,
      email: usuario.correo,
      displayName: usuario.nombre || usuario.nombres
    });
  }

  async function signOut() {
    localStorage.removeItem("aqui_nomas_token");
    setApiSession(null);
  }

  async function signInWithGoogle() {
    throw new Error("El inicio de sesión con Google no está disponible.");
  }

  async function refreshPerfil() {
    const token = localStorage.getItem("aqui_nomas_token");

    if (!token) return;

    try {
      const resultado = await obtenerSesionApi(token);
      setApiSession(resultado.usuario);
    } catch {
      await signOut();
    }
  }

  const user = apiSession;

  const perfil = apiSession
    ? {
        ...apiSession,
        nombre: apiSession.nombre || apiSession.nombres,
        rol: apiSession.rol || "usuario"
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        perfil,
        loading,
        signOut,
        refreshPerfil,
        signInWithGoogle,
        establecerSesionApi
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
