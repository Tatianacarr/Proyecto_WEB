import "./EventosPage.css"
import EventCard from "../components/atoms/EventCard"

export default function EventosPage({ eventos, onNavigate }) {
  return (
    <main className="eventos-page">
      <div className="container">
        <button className="eventos-page__back" onClick={() => onNavigate("home")}>
          <span className="material-symbols-outlined">arrow_back</span>
          Volver al inicio
        </button>

        <div className="section__header-row">
          <div>
            <h1 className="section__title section__title--left">Todos los eventos</h1>
            <p className="section__sub section__sub--left">{eventos.length} salidas y talleres programados.</p>
          </div>
        </div>

        <div className="events-grid">
          {eventos.map((evento, index) => (
            <EventCard key={evento.id} evento={evento} dataAosDelay={Math.min(index * 60, 300)} />
          ))}
        </div>

        {eventos.length === 0 && (
          <p className="eventos-page__vacio">No hay eventos programados por ahora.</p>
        )}
      </div>
    </main>
  )
}
