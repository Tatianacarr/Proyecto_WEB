import "./TestimonialCard.css"
import { useState } from "react"
function getIniciales(nombre) {
  if (!nombre) return "?"
  const partes = nombre.trim().split(/\s+/)
  const first = partes[0]?.[0] || ""
  const second = partes[1]?.[0] || ""
  return (first + second).toUpperCase()
}

function renderEstrellas(valor) {
  if (typeof valor === "string" && /[★☆]/.test(valor)) return valor
  const n = Number(valor) || 0
  const llenas = "★".repeat(Math.max(0, Math.min(5, n)))
  const vacias = "☆".repeat(Math.max(0, 5 - n))
  return llenas + vacias
}

export default function TestimonialCard({ testimonio, dataAosDelay }) {
  const nombre = testimonio.userNombre || testimonio.nombre || testimonio.usuario || testimonio.userName || "Usuario anónimo"
  const ruta = testimonio.ruta || testimonio.rutaNombre || null
  const texto = testimonio.texto || testimonio.comentario || testimonio.opinion || ""
  const iniciales = testimonio.iniciales || getIniciales(nombre)
  const foto = testimonio.userFoto || testimonio.foto || null
  const estrellasRaw = testimonio.estrellas ?? testimonio.rating ?? testimonio.calificacion ?? 0
  const [fotoError, setFotoError] = useState(false)
  const mostrarFoto = foto && !fotoError
  return (
    <div className="testimonial-card" data-aos="fade-up" data-aos-delay={dataAosDelay}>
      <span className="material-symbols-outlined testimonial-card__quote">format_quote</span>
      <div className="testimonial-card__header">
        <div className="testimonial-card__avatar">
          {mostrarFoto ? <img src={foto} alt={nombre} onError={() => setFotoError(true)} /> : iniciales}
        </div>
        <div>
          <strong className="testimonial-card__name">{nombre}</strong>
          {ruta && <span className="testimonial-card__route">{ruta}</span>}
        </div>
      </div>
      <div className="testimonial-card__stars">{renderEstrellas(estrellasRaw)}</div>
      <p className="testimonial-card__text">{texto}</p>
    </div>
  )
}