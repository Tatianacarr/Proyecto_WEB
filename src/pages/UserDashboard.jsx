import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { collection, query, where, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore"
import { updateProfile } from "firebase/auth"
import { db, auth } from "../firebase"
import { useAuth } from "../context/AuthContext"
import styles from "./UserDashboard.module.css"
import { toast } from "react-toastify"
import ImageUploader from "../components/ImageUploader"
import ConfirmModal from "../components/ConfirmModal"
import { guardarEstado, leerEstado } from "../utils/routeState"

const SECCIONES = ["Mi Perfil", "Mis Inscripciones", "Mis Opiniones"]

export default function UserDashboard({ onClose }) {
  const { user, perfil, refreshPerfil } = useAuth()
const [seccion, setSeccion] = useState(() => leerEstado("userSeccion", "Mi Perfil"))

useEffect(() => {
  guardarEstado("userSeccion", seccion)
}, [seccion])
  const [inscripciones, setInscripciones] = useState([])
  const [opiniones, setOpiniones] = useState([])
  const [nombre, setNombre] = useState(perfil?.nombre || user?.displayName || "")
  const [fotoUrl, setFotoUrl] = useState(perfil?.fotoPerfil || "")
  const [guardando, setGuardando] = useState(false)
  const [confirmAccion, setConfirmAccion] = useState(null)

  useEffect(() => {
    setNombre(perfil?.nombre || user?.displayName || "")
    setFotoUrl(perfil?.fotoPerfil || "")
  }, [perfil, user])

  useEffect(() => {
    if (!user) return
    if (seccion === "Mis Inscripciones") {
      const q = query(collection(db, "inscripciones"), where("userId", "==", user.uid))
      getDocs(q).then((snap) => setInscripciones(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
    }
    if (seccion === "Mis Opiniones") {
      const q = query(collection(db, "opiniones"), where("userId", "==", user.uid))
      getDocs(q).then((snap) => setOpiniones(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
    }
  }, [seccion, user])

  async function guardarPerfil(e) {
    e.preventDefault()
    setGuardando(true)
    try {
      await updateProfile(auth.currentUser, { displayName: nombre })
      await updateDoc(doc(db, "usuarios", user.uid), { nombre, fotoPerfil: fotoUrl || null })
      await refreshPerfil()
      toast.success("Perfil actualizado")
    } catch {
      toast.error("Error al guardar el perfil")
    } finally {
      setGuardando(false)
    }
  }

  function pedirCancelarInscripcion(id, nombreEvento) {
    setConfirmAccion({
      mensaje: `¿Seguro que quieres cancelar tu inscripción a "${nombreEvento || "este evento"}"?`,
      ejecutar: async () => {
        await deleteDoc(doc(db, "inscripciones", id))
        setInscripciones((prev) => prev.filter((i) => i.id !== id))
        toast.info("Inscripción cancelada")
      },
    })
  }
  function pedirEliminarOpinion(id) {
    setConfirmAccion({
      mensaje: "¿Eliminar esta opinión?",
      ejecutar: async () => {
        await deleteDoc(doc(db, "opiniones", id))
        setOpiniones((prev) => prev.filter((o) => o.id !== id))
        toast.info("Opinión eliminada")
      },
    })
  }

  const inicial = (perfil?.nombre || user?.displayName || "?")[0]?.toUpperCase()
  const nombreMostrado = perfil?.nombre || user?.displayName || user?.email

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
  <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
    <button className={styles.cerrar} onClick={onClose} aria-label="Cerrar">
          <span className="material-symbols-outlined">close</span>
        </button>

        <header className={styles.cabecera}>
          {fotoUrl
            ? <img src={fotoUrl} alt="Foto de perfil" className={styles.avatarImg} onError={() => setFotoUrl("")} />
            : <div className={styles.avatar}>{inicial}</div>}
          <p className={styles.nombreUsuario} title={nombreMostrado}>{nombreMostrado}</p>
        </header>

        <nav className={styles.nav}>
          {SECCIONES.map((s) => (
            <button key={s} className={`${styles.navItem} ${seccion === s ? styles.navItemActive : ""}`} onClick={() => setSeccion(s)}>
              {s}
            </button>
          ))}
        </nav>

        <div className={styles.content}>
          {seccion === "Mi Perfil" && (
            <form className={styles.form} onSubmit={guardarPerfil}>
              <div className={styles.formGrupo}>
                <label className={styles.label}>Foto de perfil</label>
                <ImageUploader value={fotoUrl} onChange={setFotoUrl} label="Foto de perfil" shape="circle" />
              </div>
              <div className={styles.formGrupo}>
                <label className={styles.label}>Nombre</label>
                <input className={styles.input} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" maxLength={50} />
              </div>
              <button className="btn btn--primary" type="submit" disabled={guardando}>
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>
            </form>
          )}

          {seccion === "Mis Inscripciones" && (
            <div className={styles.grid}>
              {inscripciones.length === 0 ? (
                <p className={styles.vacio}>Aún no tienes inscripciones.</p>
              ) : (
                inscripciones.map((i) => (
                  <div key={i.id} className={styles.card}>
                    <span className="material-symbols-outlined">event_available</span>
                    <div className={styles.cardBody}>
                      <strong>{i.eventoNombre || i.eventoId}</strong>
                      {i.eventoFecha && <span>{i.eventoFecha}</span>}
                      {i.eventoLugar && <span>📍 {i.eventoLugar}</span>}
                      {i.eventoDificultad && <span className={`badge badge--${(i.eventoBadgeClass || "").toLowerCase()}`}>{i.eventoDificultad}</span>}
                    </div>
                    <button className={styles.btnCancelar} onClick={() => pedirCancelarInscripcion(i.id, i.eventoNombre)}>Cancelar</button>
                  </div>
                ))
              )}
            </div>
          )}

          {seccion === "Mis Opiniones" && (
            <div className={styles.grid}>
              {opiniones.length === 0 ? (
                <p className={styles.vacio}>Aún no has publicado opiniones.</p>
              ) : (
                opiniones.map((o) => (
                  <div key={o.id} className={styles.card}>
                    <span className="material-symbols-outlined">rate_review</span>
                    <div className={styles.cardBody}>
                      <strong>{o.rutaNombre}</strong>
                      <p>{o.texto || o.comentario}</p>
                    </div>
                    <button className={styles.btnCancelar} onClick={() => pedirEliminarOpinion(o.id)}>Eliminar</button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={!!confirmAccion}
        message={confirmAccion?.mensaje}
        onCancel={() => setConfirmAccion(null)}
        onConfirm={async () => {
          await confirmAccion.ejecutar()
          setConfirmAccion(null)
        }}
      />
    </div>,
    document.body
  )
}