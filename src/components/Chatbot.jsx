import "./Chatbot.css"
import { useEffect, useRef, useState } from "react"
import { preguntarGemini } from "../geminiService"

const SALUDO = { autor: "bot", texto: "¡Hola! Soy el asistente de Aquí Nomás. ¿En qué te ayudo?" }

function renderTexto(texto) {
  const partes = texto.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\n)/g).filter(Boolean)
  return partes.map((parte, i) => {
    if (parte === "\n") return <br key={i} />
    if (parte.startsWith("**") && parte.endsWith("**")) return <strong key={i}>{parte.slice(2, -2)}</strong>
    if (parte.startsWith("*") && parte.endsWith("*")) return <em key={i}>{parte.slice(1, -1)}</em>
    return <span key={i}>{parte}</span>
  })
}

export default function Chatbot() {
  const [abierto, setAbierto] = useState(false)
  const [mensajes, setMensajes] = useState([SALUDO])
  const [input, setInput] = useState("")
  const [cargando, setCargando] = useState(false)
  const finRef = useRef(null)

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [mensajes, abierto])

  async function enviar(e) {
    e.preventDefault()
    const texto = input.trim()
    if (!texto || cargando) return

    const nuevos = [...mensajes, { autor: "user", texto }]
    setMensajes(nuevos)
    setInput("")
    setCargando(true)

    try {
      const respuesta = await preguntarGemini(nuevos)
      setMensajes((prev) => [...prev, { autor: "bot", texto: respuesta }])
    } catch (err) {
      setMensajes((prev) => [...prev, { autor: "bot", texto: err.message }])
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="chatbot">
      {abierto && (
        <div className="chatbot__panel">
          <div className="chatbot__header">
            <span>Asistente Aquí Nomás</span>
            <button className="chatbot__close" onClick={() => setAbierto(false)}>×</button>
          </div>

          <div className="chatbot__body">
            {mensajes.map((m, i) => (
              <div key={i} className={`chatbot__msg chatbot__msg--${m.autor}`}>
                {renderTexto(m.texto)}
              </div>
            ))}
            {cargando && <div className="chatbot__msg chatbot__msg--bot">Escribiendo...</div>}
            <div ref={finRef} />
          </div>

          <form className="chatbot__form" onSubmit={enviar}>
            <input
              className="chatbot__input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta..."
            />
            <button className="chatbot__send" type="submit" disabled={cargando}>
              <span className="material-symbols-outlined">send</span>
            </button>
          </form>
        </div>
      )}

      <button className="chatbot__fab" onClick={() => setAbierto((v) => !v)} aria-label="Abrir chat">
        <span className="material-symbols-outlined">{abierto ? "close" : "chat"}</span>
      </button>
    </div>
  )
}
