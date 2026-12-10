import "./AuthModal.css";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../context/AuthContext";
import { iniciarSesionApi, registrarUsuario } from "../services/authApi";
import { toast } from "react-toastify";

const registroInicial = { nombres: "", apellidos: "", telefono: "", correo: "", password: "", confirmarPassword: "" };
const loginInicial = { correo: "", password: "" };

function validarRegistro(datos) {
  if (!datos.nombres.trim() || !datos.apellidos.trim()) return "Nombres y apellidos son obligatorios.";
  if (!/^[0-9+\s()-]{7,15}$/.test(datos.telefono)) return "Ingresa un teléfono válido.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) return "Ingresa un correo válido.";
  if (datos.password.length < 8 || !/[A-Z]/.test(datos.password) || !/[a-z]/.test(datos.password) || !/[0-9]/.test(datos.password) || !/[^A-Za-z0-9]/.test(datos.password)) return "La contraseña debe tener 8 caracteres, mayúscula, minúscula, número y símbolo.";
  if (datos.password !== datos.confirmarPassword) return "Las contraseñas no coinciden.";
  return "";
}

export default function AuthModal({ open, onClose, tabInit = "login" }) {
  const { signInWithGoogle, establecerSesionApi } = useAuth();
  const [tab, setTab] = useState(tabInit);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);
  const [cargandoGoogle, setCargandoGoogle] = useState(false);
  const [registro, setRegistro] = useState(registroInicial);
  const [login, setLogin] = useState(loginInicial);

  useEffect(() => { if (open) { setTab(tabInit); setError(""); setMensaje(""); } }, [open, tabInit]);
  if (!open) return null;

  function cambiarRegistro(campo, valor) { setRegistro((actual) => ({ ...actual, [campo]: valor })); }
  function cambiarLogin(campo, valor) { setLogin((actual) => ({ ...actual, [campo]: valor })); }

  async function handleLogin(e) {
    e.preventDefault(); setError(""); setMensaje("");
    if (!login.correo.trim() || !login.password) { setError("Ingresa tu correo y contraseña."); return; }
    setCargando(true);
    try {
      const resultado = await iniciarSesionApi(login);
      establecerSesionApi(resultado.token, resultado.usuario);
      toast.success("¡Bienvenido a Aquí Nomás!"); onClose();
    } catch (err) { setError(err.message); }
    finally { setCargando(false); }
  }

  async function handleRegistro(e) {
    e.preventDefault(); setError(""); setMensaje("");
    const validacion = validarRegistro(registro);
    if (validacion) { setError(validacion); return; }
    setCargando(true);
    try {
      const { confirmarPassword, ...datos } = registro;
      const resultado = await registrarUsuario(datos);
      setMensaje(resultado.mensaje); setRegistro(registroInicial);
      toast.success("Registro completado. Revisa tu correo.");
    } catch (err) { setError(err.message); }
    finally { setCargando(false); }
  }

  async function handleGoogle() {
    setError(""); setCargandoGoogle(true);
    try { await signInWithGoogle(); toast.success("¡Sesión iniciada con Google!"); onClose(); }
    catch { setError("No se pudo iniciar sesión con Google."); }
    finally { setCargandoGoogle(false); }
  }

  const campo = (label, name, value, setter, props = {}) => <>
    <label className="auth-modal__label">{label}</label>
    <input className="auth-modal__input" value={value} onChange={(e) => setter(name, e.target.value)} required {...props} />
  </>;

  const modal = <div className="auth-modal" onClick={onClose}>
    <div className="auth-modal__panel" onClick={(e) => e.stopPropagation()}>
      <button className="auth-modal__close" onClick={onClose} aria-label="Cerrar">×</button>
      <div className="auth-modal__tabs">
        <button className={`auth-modal__tab${tab === "login" ? " auth-modal__tab--active" : ""}`} onClick={() => { setTab("login"); setError(""); setMensaje(""); }}>Iniciar sesión</button>
        <button className={`auth-modal__tab${tab === "register" ? " auth-modal__tab--active" : ""}`} onClick={() => { setTab("register"); setError(""); setMensaje(""); }}>Registrarse</button>
      </div>
      {error && <p className="auth-modal__error">{error}</p>}
      {mensaje && <p className="auth-modal__reset-msg">{mensaje}</p>}
      <button type="button" className="btn btn--outline-dark auth-modal__google" onClick={handleGoogle} disabled={cargandoGoogle}>
        <span className="material-symbols-outlined">account_circle</span>{cargandoGoogle ? "Conectando..." : "Continuar con Google"}
      </button>
      <div className="auth-modal__divider"><span>o con tu correo</span></div>
      {tab === "login" ? <form className="auth-modal__form" onSubmit={handleLogin}>
        {campo("Correo electrónico", "correo", login.correo, cambiarLogin, { type: "email", placeholder: "tucorreo@ejemplo.com", maxLength: 120 })}
        {campo("Contraseña", "password", login.password, cambiarLogin, { type: "password", placeholder: "Tu contraseña", maxLength: 100 })}
        <button className="btn btn--primary auth-modal__submit" type="submit" disabled={cargando}>{cargando ? "Ingresando..." : "Iniciar sesión"}</button>
      </form> : <form className="auth-modal__form" onSubmit={handleRegistro}>
        {campo("Nombres", "nombres", registro.nombres, cambiarRegistro, { placeholder: "Tus nombres", maxLength: 60 })}
        {campo("Apellidos", "apellidos", registro.apellidos, cambiarRegistro, { placeholder: "Tus apellidos", maxLength: 60 })}
        {campo("Teléfono", "telefono", registro.telefono, cambiarRegistro, { type: "tel", placeholder: "0991234567", maxLength: 15 })}
        {campo("Correo electrónico", "correo", registro.correo, cambiarRegistro, { type: "email", placeholder: "tucorreo@ejemplo.com", maxLength: 120 })}
        {campo("Contraseña", "password", registro.password, cambiarRegistro, { type: "password", placeholder: "8 caracteres, mayúscula, número y símbolo", maxLength: 100 })}
        {campo("Confirmar contraseña", "confirmarPassword", registro.confirmarPassword, cambiarRegistro, { type: "password", placeholder: "Repite tu contraseña", maxLength: 100 })}
        <button className="btn btn--primary auth-modal__submit" type="submit" disabled={cargando}>{cargando ? "Creando cuenta..." : "Crear cuenta"}</button>
      </form>}
    </div>
  </div>;
  return createPortal(modal, document.body);
}
