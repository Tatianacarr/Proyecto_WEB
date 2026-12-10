import "./Loader.css"
import { useEffect, useRef, useState } from "react"
import lottie from "lottie-web"
import runningAnimation from "../assets/Cute_Boy_Running.json"

export default function Loader() {
  const containerRef = useRef(null)
  const [oculto, setOculto] = useState(false)
  const [removido, setRemovido] = useState(false)

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: containerRef.current,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: runningAnimation,
    })
    const t1 = setTimeout(() => setOculto(true), 3000)
    const t2 = setTimeout(() => setRemovido(true), 3600)
    return () => {
      anim.destroy()
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  if (removido) return null
  return (
    <div id="loader-screen" className={oculto ? "oculto" : ""}>
      <div id="runner-animation" ref={containerRef} />
      <h2>Bienvenido a Aquí Nomás</h2>
      <p>Cargando rutas turísticas...</p>
    </div>
  )
}
