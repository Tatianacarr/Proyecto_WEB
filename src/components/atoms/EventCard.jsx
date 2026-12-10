import "./EventCard.css"
import { useEffect, useState } from "react"
import { addDoc, collection, query, where, getDocs, deleteDoc, doc, serverTimestamp } from "firebase/firestore"
import { db } from "../../firebase"
import { useAuth } from "../../context/AuthContext"
import AuthModal from "../AuthModal"
import PaymentModal from "../PaymentModal"
import { toast } from "react-toastify"
import ConfirmModal from "../ConfirmModal"

export default function EventCard({ evento, dataAosDelay }) {
  const { user } = useAuth()
  const [inscrito, setInscrito] = useState(false)
  const [inscripcionId, setInscripcionId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [inscritos, setInscritos] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    async function verificar() {
      const qConteo = query(collection(db, "inscripciones"), where("eventoId", "==", evento.id))
      const snapConteo = await getDocs(qConteo)
      setInscritos(snapConteo.size)
      if (user && evento.id) {
        const qUsuario = query(
          collection(db, "inscripciones"),
          where("eventoId", "==", evento.id),
          where("userId", "==", user.uid)
        )
        const snapUsuario = await getDocs(qUsuario)
        if (!snapUsuario.empty) {
          setInscrito(true)
          setInscripcionId(snapUsuario.docs[0].id)
        }
      }
    }
    verificar()
  }, [user, evento.id])

  async function crearInscripcion() {
    setLoading(true)
    try {
      const ref = await addDoc(collection(db, "inscripciones"), {
        eventoId: evento.id,
        eventoNombre: evento.titulo,
        eventoFecha: evento.fecha,
        eventoLugar: evento.lugar,
        eventoDificultad: evento.dificultad,
        eventoBadgeClass: evento.badgeClass,
        userId: user.uid,
        userEmail: user.email,
        fecha: serverTimestamp(),
      })
      setInscrito(true)
      setInscripcionId(ref.id)
      setInscritos((prev) => prev + 1)
      toast.success("¡Te inscribiste correctamente!")
    } catch (err) {
      console.error("Error al inscribirse:", err)
      toast.error("No se pudo completar la inscripción")
    } finally {
      setLoading(false)
    }
  }

  function handleInscribirse() {
    if (!user) { setShowAuthModal(true); return }
    if (inscrito || loading) return
    if (!evento.esFree) setShowPayment(true)
    else crearInscripcion()
  }

  async function handleCancelar() {
    if (!inscripcionId) return
    setShowConfirm(true)
  }

  async function confirmarCancelacion() {
    setShowConfirm(false)
    try {
      await deleteDoc(doc(db, "inscripciones", inscripcionId))
      setInscrito(false)
      setInscripcionId(null)
      setInscritos((prev) => Math.max(0, prev - 1))
      toast.info("Inscripción cancelada")
    } catch {
      toast.error("No se pudo cancelar la inscripción")
    }
  }

  const cuposRestantes = (Number(evento.cupos) || 0) - inscritos
  const sinCupos = cuposRestantes <= 0

  return (
    <div className="event-card" data-aos="fade-up" data-aos-delay={dataAosDelay}>
      <div className="event-card__top">
        <span className="event-card__date">{evento.fecha}</span>
        <span className={`badge badge--${evento.badgeClass}`}>{evento.dificultad}</span>
      </div>
      <h3 className="event-card__title">{evento.titulo}</h3>
      <p className="event-card__place"><span className="material-symbols-outlined">location_on</span>{evento.lugar}</p>
      <p className="event-card__spots">
        {sinCupos ? "Sin cupos" : `${cuposRestantes} cupos disponibles`}
        <span className="event-card__inscritos"> · {inscritos} inscritos</span>
      </p>
      <div className="event-card__footer">
        <span className={`event-card__price${evento.esFree ? " event-card__price--free" : ""}`}>{evento.precio}</span>
        {!user ? (
          <button className="btn btn--ghost btn--sm" onClick={handleInscribirse}>Iniciar sesión</button>
        ) : inscrito ? (
          <button className="btn btn--outline btn--sm" onClick={handleCancelar}>Cancelar inscripción</button>
        ) : sinCupos ? (
          <button className="btn btn--primary btn--sm" disabled>Sin cupos</button>
        ) : (
          <button className="btn btn--primary btn--sm" onClick={handleInscribirse} disabled={loading}>
            {loading ? "..." : "Registrarse"}
          </button>
        )}
      </div>
      <AuthModal open={showAuthModal} onClose={() => setShowAuthModal(false)} tabInit="login" />
      <PaymentModal
        open={showPayment}
        evento={evento}
        onClose={() => setShowPayment(false)}
        onConfirm={() => { setShowPayment(false); crearInscripcion() }}
      />
      <ConfirmModal
        open={showConfirm}
        title="Cancelar inscripción"
        message={`¿Seguro que quieres cancelar tu inscripción a "${evento.titulo}"?`}
        confirmLabel="Sí, cancelar"
        onCancel={() => setShowConfirm(false)}
        onConfirm={confirmarCancelacion}
      />
    </div>
  )
}