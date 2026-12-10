import "./RoutesSection.css"
import SectionHeader from "../atoms/SectionHeader"
import RouteCard from "../atoms/RouteCard"

export default function RoutesSection({ rutas, onSelectRuta, onNavigate }) {
  const rutasMostradas = rutas.slice(0, 3)

  return (
    <section className="section section--surface" id="rutas">
      <div className="container">
        <SectionHeader
          dataAos="fade-up"
          title="Rutas Destacadas"
          subtitle="Explora las montañas y volcanes que rodean Quito, desde caminatas familiares hasta ascensos técnicos."
        />
        <div className="routes-grid">
          {rutasMostradas.map((ruta, index) => (
            <RouteCard
              key={ruta.id}
              ruta={ruta}
              onSelect={onSelectRuta}
              dataAos="fade-up"
              dataAosDelay={Math.min(index * 100, 300)}
            />
          ))}
        </div>
        <div className="section__cta">
          <button
            className="btn btn--outline-dark"
            onClick={() => onNavigate("rutas")}
          >
            Ver todas las rutas ({rutas.length})
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
      </div>
    </section>
  )
}
