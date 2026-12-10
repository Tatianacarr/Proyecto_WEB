import "./RouteCard.css"
export default function RouteCard({ ruta, onSelect, dataAos, dataAosDelay }) {
  return (
    <article className="route-card" data-aos={dataAos || "fade-up"} data-aos-delay={dataAosDelay}>
      <div className="route-card__img-wrap">
        <img src={ruta.imgUrl || ruta.img} alt={ruta.nombre} className="route-card__img" loading="lazy" />
        <span className={`badge badge--${ruta.badgeClass}`}>{ruta.dificultad}</span>
      </div>
      <div className="route-card__body">
        <h3 className="route-card__name">{ruta.nombre}</h3>
        <p className="route-card__desc">{ruta.desc}</p>
        <div className="route-card__meta">
          <span className="meta-item"><span className="material-symbols-outlined">schedule</span>{ruta.tiempo}</span>
          <span className="meta-item"><span className="material-symbols-outlined">altitude</span>{ruta.altitud}</span>
          <span className="meta-item"><span className="material-symbols-outlined">distance</span>{ruta.distancia}</span>
          <span className="meta-item"><span className="material-symbols-outlined">calendar_month</span>{ruta.temporada}</span>
        </div>
        <button className="btn btn--outline btn--block" onClick={() => onSelect(ruta)}>
          Ver detalles
        </button>
      </div>
    </article>
  )
}
