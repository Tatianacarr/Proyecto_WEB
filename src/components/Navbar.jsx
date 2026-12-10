import "./Navbar.css"
import { useState } from "react"
import { createPortal } from "react-dom"
import { useAuth } from "../context/AuthContext"
import AuthModal from "./AuthModal"
import ThemeToggle from "./ThemeToggle"
import { toast } from "react-toastify"

export default function Navbar({ onNavigate }) {
  const [open, setOpen] = useState(false)
  const [authModal, setAuthModal] = useState({ abierto: false, tab: "login" })
  const { user, perfil, signOut } = useAuth()

  function abrirLogin() { setAuthModal({ abierto: true, tab: "login" }) }
  function abrirRegistro() { setAuthModal({ abierto: true, tab: "register" }) }
  function cerrarModal() { setAuthModal({ abierto: false, tab: "login" }) }
  function handleSignOut() { signOut(); toast.info("Sesión cerrada") }

  const botonesAuth = user ? (
    <>
      {perfil?.rol === "admin" && (
        <button className="btn btn--ghost" onClick={() => { onNavigate?.("admin"); setOpen(false) }}>
          Panel Admin
        </button>
      )}
      {user?.nombres && <button className="btn btn--ghost" onClick={() => { window.location.href = "/dashboard"; setOpen(false); }}>Panel S9</button>}
      <button
        className="topnav__user"
        onClick={() => { if (user?.nombres) window.location.href = "/dashboard"; else onNavigate?.("perfil"); setOpen(false) }}
      >
<span className="material-symbols-outlined">account_circle</span>
<span className="topnav__user-name">{perfil?.nombre || user.displayName || user.email}</span>
</button>
      <button className="btn btn--ghost" onClick={handleSignOut}>Cerrar sesión</button>
    </>
  ) : (
    <>
      <button className="btn btn--ghost" onClick={abrirLogin}>Iniciar sesión</button>
      <button className="btn btn--primary" onClick={abrirRegistro}>Registrarse</button>
    </>
  )

  const modal = (
    <AuthModal
      open={authModal.abierto}
      onClose={cerrarModal}
      tabInit={authModal.tab}
    />
  )

  return (
    <header className="topnav" id="inicio">
      <div className="topnav__inner">
        <button className="topnav__logo" style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }} onClick={() => onNavigate?.("home")}>⛰ Aquí Nomás</button>

        <button
          className="nav-toggle__btn"
          onClick={() => setOpen(!open)}
          aria-label="Menú"
        >
          <span style={{ transform: open ? "translateY(7px) rotate(45deg)" : "none", display: "block", width: "22px", height: "2px", background: "var(--on-surface)", borderRadius: "2px", transition: "transform 0.25s, opacity 0.25s" }}></span>
          <span style={{ opacity: open ? 0 : 1, display: "block", width: "22px", height: "2px", background: "var(--on-surface)", borderRadius: "2px", transition: "opacity 0.25s" }}></span>
          <span style={{ transform: open ? "translateY(-7px) rotate(-45deg)" : "none", display: "block", width: "22px", height: "2px", background: "var(--on-surface)", borderRadius: "2px", transition: "transform 0.25s" }}></span>
        </button>

        <nav className="topnav__links" style={{ maxHeight: open ? "30rem" : undefined }}>
          <button className="topnav__link" onClick={() => { onNavigate?.("rutas"); setOpen(false) }}>Rutas</button>
          <a className="topnav__link" href="#galeria" onClick={() => { onNavigate?.("home"); setOpen(false) }}>Galería</a>
          <a className="topnav__link" href="#features" onClick={() => { onNavigate?.("home"); setOpen(false) }}>Herramientas</a>
          <a className="topnav__link" href="#opiniones" onClick={() => { onNavigate?.("home"); setOpen(false) }}>Opiniones</a>
          <button className="topnav__link" onClick={() => { onNavigate?.("eventos"); setOpen(false) }}>Eventos</button>
          <a className="topnav__link" href="#faq" onClick={() => { onNavigate?.("home"); setOpen(false) }}>FAQ</a>
          <a className="topnav__link" href="#contacto" onClick={() => { onNavigate?.("home"); setOpen(false) }}>Contacto</a>

          <div className="topnav__mobile-auth">
            {botonesAuth}
            <ThemeToggle />
          </div>
        </nav>

        <div className="topnav__ctas">
          {botonesAuth}
          <ThemeToggle />
        </div>
      </div>

      {createPortal(modal, document.body)}
    </header>
  )
}
