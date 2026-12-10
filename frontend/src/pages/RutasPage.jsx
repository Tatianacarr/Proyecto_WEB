import "./RutasPage.css"
import { useState } from "react"
import RouteCard from "../components/atoms/RouteCard"

const DIFICULTADES = ["Todas", "Fácil", "Moderada", "Difícil"]

export default function RutasPage({ rutas, onSelectRuta, onNavigate }) {
  const [filtro, setFiltro] = useState("Todas")

  const rutasFiltradas = filtro === "Todas"
    ? rutas
    : rutas.filter((r) => (r.dificultad || "").toLowerCase().startsWith(filtro.toLowerCase().slice(0, 4)))

  return (
    <main className="rutas-page">
      <div className="container">
        <button className="rutas-page__back" onClick={() => onNavigate("home")}>
          <span className="material-symbols-outlined">arrow_back</span>
          Volver al inicio
        </button>

        <div className="section__header-row">
          <div>
            <h1 className="section__title section__title--left">Todas las rutas</h1>
            <p className="section__sub section__sub--left">{rutas.length} rutas verificadas por la comunidad.</p>
          </div>
        </div>

        <div className="rutas-page__filtros">
          {DIFICULTADES.map((d) => (
            <button
              key={d}
              className={`rutas-page__filtro${filtro === d ? " rutas-page__filtro--activo" : ""}`}
              onClick={() => setFiltro(d)}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="routes-grid">
          {rutasFiltradas.map((ruta, index) => (
            <RouteCard
              key={ruta.id}
              ruta={ruta}
              onSelect={onSelectRuta}
              dataAos="fade-up"
              dataAosDelay={Math.min(index * 60, 300)}
            />
          ))}
        </div>

        {rutasFiltradas.length === 0 && (
          <p className="rutas-page__vacio">No hay rutas con este filtro todavía.</p>
        )}
      </div>
    </main>
  )
}
