import "./FooterSection.css"
import { useState } from "react"

const INFO_CONTENIDO = {
  privacidad: {
    titulo: "Política de Privacidad",
    texto: "En Aquí Nomás recopilamos únicamente los datos necesarios para tu cuenta (nombre, correo y foto de perfil) y para gestionar tus inscripciones y opiniones. No compartimos tu información con terceros. Puedes solicitar la eliminación de tu cuenta y datos escribiéndonos a hola@aquinomas.ec.",
  },
  terminos: {
    titulo: "Términos y Condiciones",
    texto: "El uso de Aquí Nomás implica que el senderismo y montañismo conllevan riesgos inherentes. La información de rutas es referencial y no reemplaza el criterio propio ni la preparación física adecuada. Aquí Nomás no se responsabiliza por accidentes ocurridos durante la práctica de las actividades sugeridas en la plataforma.",
  },
  cookies: {
    titulo: "Política de Cookies",
    texto: "Usamos almacenamiento local del navegador únicamente para recordar tu preferencia de tema (claro/oscuro) y tu sesión de autenticación. No utilizamos cookies de rastreo publicitario.",
  },
  equipo: {
    titulo: "Guía de Equipo",
    texto: "Para rutas de baja altura: calzado de trekking, ropa por capas, protector solar y 1.5L de agua mínimo. Para páramo y cumbres (sobre 4000m): añade ropa térmica, cortavientos impermeable, guantes, gorro y bastones. Para glaciar: equipo técnico (crampones, piolet, arnés) y guía certificado obligatorio. Revisa siempre el detalle de cada ruta para recomendaciones específicas.",
  },
}

const VISTAS_VALIDAS = ["home", "rutas", "eventos", "perfil", "admin"]
const WEATHER_URL = "https://www.windy.com/-Quito/wind?quito,-0.180,-78.467,9"

function detectarLegal(href = "", label = "") {
  const s = (href + " " + label).toLowerCase()
  if (s.includes("privacid")) return "privacidad"
  if (s.includes("termino") || s.includes("término")) return "terminos"
  if (s.includes("cookie")) return "cookies"
  return null
}

function detectarRecurso(href = "", label = "") {
  const s = (href + " " + label).toLowerCase()
  if (s.includes("gpx") || s.includes("mapa")) return "gpx"
  if (s.includes("equipo")) return "equipo"
  if (s.includes("clima")) return "clima"
  return null
}

export default function FooterSection({ footerLinks, onNavigate }) {
  const [info, setInfo] = useState(null)

  function handleClick(e, link) {
    const legalKey = detectarLegal(link.href, link.label)
    if (legalKey) {
      e.preventDefault()
      setInfo(legalKey)
      return
    }

    const recursoKey = detectarRecurso(link.href, link.label)
    if (recursoKey === "gpx") {
      e.preventDefault()
      onNavigate?.("rutas")
      return
    }
    if (recursoKey === "equipo") {
      e.preventDefault()
      setInfo("equipo")
      return
    }
    if (recursoKey === "clima") {
      e.preventDefault()
      window.open(WEATHER_URL, "_blank", "noopener,noreferrer")
      return
    }

    const href = link.href || ""
    if (href.startsWith("#") && href.length > 1) {
      e.preventDefault()
      onNavigate?.("home")
      setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: "smooth" }), 60)
      return
    }
    if (href === "#") {
      e.preventDefault()
      return
    }
    const posibleVista = href.replace(/^\//, "")
    if (VISTAS_VALIDAS.includes(posibleVista)) {
      e.preventDefault()
      onNavigate?.(posibleVista)
    }
  }

  return (
    <footer className="footer">
      <div className="footer__cols container">
        <div className="footer__brand-wrap">
          <div className="footer__brand">
            <span className="footer__logo">⛰ Aquí Nomás</span>
            <p className="footer__tagline">La guía definitiva para explorar los Andes ecuatorianos con seguridad, respeto y pasión por la montaña.</p>
          </div>
        </div>

        {footerLinks.map((group) => (
          <div className="footer__col" key={group.title}>
            <h5 className="footer__col-title">{group.title}</h5>
            <ul className="footer__links">
              {group.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} onClick={(e) => handleClick(e, link)}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="footer__separator"></div>
      <div className="footer__bottom">
        <p>© 2026 Aquí Nomás - Hecho en los Andes.</p>
      </div>

      {info && (
        <div className="legal-modal" onClick={() => setInfo(null)}>
          <div className="legal-modal__panel" onClick={(e) => e.stopPropagation()}>
            <button className="legal-modal__close" onClick={() => setInfo(null)}>×</button>
            <h3>{INFO_CONTENIDO[info].titulo}</h3>
            <p>{INFO_CONTENIDO[info].texto}</p>
          </div>
        </div>
      )}
    </footer>
  )
}