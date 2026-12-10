import "./ContactSection.css"
import { useState } from "react"
import { toast } from "react-toastify"
import { enviarMensaje } from "../../firebaseService"

const initialForm = {
  nombre: "",
  correo: "",
  asunto: "Reportar Ruta",
  mensaje: "",
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ContactSection() {
  const [formData, setFormData] = useState(initialForm)
  const [status, setStatus] = useState("idle")
  const [feedback, setFeedback] = useState("")

  function handleChange(event) {
    const { id, value } = event.target
    setFormData((prev) => ({ ...prev, [id]: value }))
    if (status !== "idle") {
      setStatus("idle")
      setFeedback("")
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (status === "sending") {
      return
    }

    const { nombre, correo, mensaje } = formData
    if (!nombre.trim() || !correo.trim() || !mensaje.trim()) {
      setStatus("error")
      setFeedback("Todos los campos obligatorios deben completarse.")
      return
    }

    if (!emailRegex.test(correo.trim())) {
      setStatus("error")
      setFeedback("Ingresa un correo electrónico válido.")
      return
    }

    setStatus("sending")
    setFeedback("")

    try {
      await enviarMensaje({
        ...formData,
        nombre: formData.nombre.trim(),
        correo: formData.correo.trim(),
        mensaje: formData.mensaje.trim(),
      })
      setStatus("success")
      setFeedback("✓ Mensaje enviado correctamente.")
      setFormData(initialForm)
      toast.success("Mensaje enviado correctamente")
    } catch (error) {
      console.error("Error enviando mensaje:", error)
      setStatus("error")
      setFeedback("✗ Error al enviar. Intenta de nuevo.")
      toast.error("Error al enviar el mensaje")
    }
  }

  return (
    <section className="section section--dark" id="contacto">
      <div className="container">
        <div className="contact-grid">
          <div className="contact-info" data-aos="fade-right">
            <h2 className="section__title section__title--white">¿Tienes alguna pregunta?</h2>
            <p className="contact-info__sub">¿Quieres reportar una ruta, colaborar o simplemente saber más? Escríbenos.</p>
            <ul className="contact-info__list">
              {[
                { icon: "mail", label: "Correo", value: "hola@aquinomas.ec" },
                { icon: "call", label: "WhatsApp", value: "+593 97 899 0142" },
                { icon: "location_on", label: "Base de Operaciones", value: "Quito, Ecuador" },
              ].map((contacto) => (
              <li className="contact-info__item" key={contacto.label}>
                  <div className="contact-info__icon-wrap"><span className="material-symbols-outlined">{contacto.icon}</span></div>
                  <div>
                    <span className="contact-info__label">{contacto.label}</span>
                    <span className="contact-info__value">{contacto.value}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="contact-form-wrap" data-aos="fade-left">
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="field field--dark">
                <label className="field__label field__label--dark" htmlFor="nombre">Nombre completo</label>
                <input
                  className="field__input field__input--dark"
                  type="text"
                  placeholder="Juan Pérez"
                  id="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  maxLength={25}
                  required
                />
              </div>

              <div className="field field--dark">
                <label className="field__label field__label--dark" htmlFor="correo">Correo electrónico</label>
                <input
                  className="field__input field__input--dark"
                  type="email"
                  id="correo"
                  placeholder="juan@ejemplo.com"
                  value={formData.correo}
                  onChange={handleChange}
                  maxLength={50}
                  required
                />
              </div>

              <div className="field field--dark">
                <label className="field__label field__label--dark" htmlFor="asunto">Asunto</label>
                <select
                  className="field__input field__input--dark field__select"
                  id="asunto"
                  value={formData.asunto}
                  onChange={handleChange}
                >
                  <option>Reportar Ruta</option>
                  <option>Soporte Técnico</option>
                  <option>Colaboración</option>
                  <option>Otro</option>
                </select>
              </div>

              <div className="field field--dark">
                <label className="field__label field__label--dark" htmlFor="mensaje">Mensaje</label>
                <textarea
                  className="field__input field__input--dark field__textarea"
                  rows="4"
                  id="mensaje"
                  placeholder="Cuéntanos..."
                  value={formData.mensaje}
                  onChange={handleChange}
                  maxLength={150}
                  required
                ></textarea>
              </div>

              <button
                className="btn btn--primary btn--block"
                type="submit"
                disabled={status === "sending"}
              >
                {status === "sending" ? "Enviando..." : "Enviar mensaje"}
              </button>

              {status === "success" ? (
                <p style={{ color: "#4ade80", marginTop: "0.5rem", fontSize: "0.9rem" }}>{feedback}</p>
              ) : null}

              {status === "error" ? (
                <p style={{ color: "#f87171", marginTop: "0.5rem", fontSize: "0.9rem" }}>{feedback}</p>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
