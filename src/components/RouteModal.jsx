import "./RouteModal.css"
import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import iconUrl from "leaflet/dist/images/marker-icon.png"
import iconShadow from "leaflet/dist/images/marker-shadow.png"
import { addDoc, collection, query, where, getDocs, serverTimestamp } from "firebase/firestore"
import { db } from "../firebase"
import { useAuth } from "../context/AuthContext"
import AuthModal from "./AuthModal"
import { toast } from "react-toastify"

L.Marker.prototype.options.icon = L.icon({
  iconUrl,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41],
})

const ESTRELLAS = [1, 2, 3, 4, 5]

function OpinionForm({ rutaId, rutaNombre, user, perfil, onNuevaOpinion }) {
  const [texto, setTexto] = useState("")
  const [estrellas, setEstrellas] = useState(5)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function handleEnviar(e) {
    e.preventDefault()
    if (!texto.trim()) return
    setEnviando(true)
    try {
      const userNombre = perfil?.nombre || user.displayName || user.email
      const userFoto = perfil?.fotoPerfil || user.photoURL || null
      const nueva = await addDoc(collection(db, "opiniones"), {
        rutaId,
        rutaNombre,
        userId: user.uid,
        userNombre,
        userFoto,
        texto: texto.trim(),
        estrellas,
        creadoEn: serverTimestamp(),
      })
      setTexto("")
      setEstrellas(5)
      setEnviado(true)
      onNuevaOpinion({ id: nueva.id, rutaId, rutaNombre, userId: user.uid, userNombre, userFoto, texto: texto.trim(), estrellas })
      setTimeout(() => setEnviado(false), 3000)
      toast.success("¡Gracias por tu opinión!")
    } catch (err) {
      console.error(err)
      toast.error("No se pudo enviar tu opinión")
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form className="opinion-form" onSubmit={handleEnviar}>
      <div className="opinion-form__estrellas">
        {ESTRELLAS.map(n => (
          <button
            key={n}
            type="button"
            className={`opinion-form__estrella${n <= estrellas ? " opinion-form__estrella--on" : ""}`}
            onClick={() => setEstrellas(n)}
          >★</button>
        ))}
      </div>
      <textarea
        className="opinion-form__textarea"
        value={texto}
        onChange={e => setTexto(e.target.value)}
        placeholder="Comparte tu experiencia en esta ruta..."
        rows={3}
        maxLength={400}
        required
      />
      <button className="btn btn--primary btn--sm" type="submit" disabled={enviando}>
        {enviando ? "Enviando..." : "Publicar opinión"}
      </button>
      {enviado && <p className="opinion-form__ok">¡Opinión publicada!</p>}
    </form>
  )
}

function OpinionesList({ opiniones }) {
  if (opiniones.length === 0) return (
    <p className="opiniones-empty">Sé el primero en dejar una opinión sobre esta ruta.</p>
  )
  return (
    <div className="opiniones-list">
      {opiniones.map(op => (
        <div key={op.id} className="opinion-item">
          <div className="opinion-item__header">
            <strong className="opinion-item__nombre">{op.userNombre}</strong>
            <span className="opinion-item__estrellas">{"★".repeat(op.estrellas)}{"☆".repeat(5 - op.estrellas)}</span>
          </div>
          <p className="opinion-item__texto">{op.texto}</p>
        </div>
      ))}
    </div>
  )
}

export default function RouteModal({ ruta, onClose }) {
  const { user, perfil } = useAuth()
  const [opiniones, setOpiniones] = useState([])
  const [showAuthModal, setShowAuthModal] = useState(false)

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", handler)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handler)
      document.body.style.overflow = ""
    }
  }, [onClose])

  useEffect(() => {
    if (!ruta?.id) return
    const q = query(collection(db, "opiniones"), where("rutaId", "==", ruta.id))
    getDocs(q).then(snap => setOpiniones(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
  }, [ruta?.id])

  return (
    <div className="route-modal is-open">
      <div className="route-modal__backdrop" onClick={onClose}></div>
      <div className="route-modal__panel">
        <button className="route-modal__close" onClick={onClose}>
          <span className="material-symbols-outlined">close</span>
        </button>
        <div className="route-modal__img-wrap">
          <img src={ruta.imgUrl || ruta.img} alt={ruta.nombre} className="route-modal__img" />
          <span className={`badge badge--${ruta.badgeClass} route-modal__badge`}>{ruta.dificultad}</span>
        </div>
        <div className="route-modal__body">
          <span className="route-modal__label">Detalles técnicos</span>
          <h2 className="route-modal__title">{ruta.nombre}</h2>
          <div className="route-modal__meta">
            <div className="meta-pill"><span className="material-symbols-outlined">altitude</span> {ruta.altitud}</div>
            <div className="meta-pill"><span className="material-symbols-outlined">distance</span> {ruta.distancia}</div>
            <div className="meta-pill"><span className="material-symbols-outlined">schedule</span> {ruta.tiempo}</div>
            <div className="meta-pill"><span className="material-symbols-outlined">calendar_month</span> {ruta.temporada}</div>
          </div>
          <p className="route-modal__desc">{ruta.descripcion}</p>
          <div className="route-modal__tip">
            <span className="material-symbols-outlined">tips_and_updates</span>
            <span>{ruta.tip}</span>
          </div>

          {ruta.lat && ruta.lng && (
            <div className="route-modal__map-container">
              <MapContainer
                center={[ruta.lat, ruta.lng]}
                zoom={13}
                style={{ height: "260px", width: "100%", borderRadius: "12px" }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[ruta.lat, ruta.lng]}>
                  <Popup>{ruta.nombre}</Popup>
                </Marker>
              </MapContainer>
            </div>
          )}

          <div className="route-modal__opiniones">
            <h3 className="opiniones-titulo">Opiniones</h3>
            <OpinionesList opiniones={opiniones} />

            {user ? (
              <OpinionForm
                rutaId={ruta.id}
                rutaNombre={ruta.nombre}
                user={user}
                perfil={perfil}
                onNuevaOpinion={op => setOpiniones(prev => [op, ...prev])}
              />
            ) : (
              <div className="opiniones-login">
                <p>¿Has hecho esta ruta? Inicia sesión para dejar tu opinión.</p>
                <button className="btn btn--ghost btn--sm" onClick={() => setShowAuthModal(true)}>
                  Iniciar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <AuthModal open={showAuthModal} onClose={() => setShowAuthModal(false)} tabInit="login" />
    </div>
  )
}
