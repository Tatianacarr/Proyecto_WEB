import "./EventsSection.css";
import EventCard from "../atoms/EventCard";

export default function EventsSection({ eventos, onNavigate }) {
  const eventosMostrados = eventos.slice(0, 3);

  return (
    <section className="section section--light" id="eventos">
      <div className="container">
        <div className="section__header-row">
          <div>
            <h2 className="section__title section__title--left">
              Próximos Eventos
            </h2>
            <p className="section__sub section__sub--left">
              Únete a nuestras salidas grupales organizadas.
            </p>
          </div>
          <button
            className="btn btn--outline-dark"
            onClick={() => onNavigate("eventos")}
          >
            Ver todos{" "}
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
        <div className="events-grid">
          {eventosMostrados.map((evento, index) => (
            <EventCard
              key={evento.id}
              evento={evento}
              dataAosDelay={index * 100}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
