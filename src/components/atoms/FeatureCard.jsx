import "./FeatureCard.css"
export default function FeatureCard({ feature, dataAosDelay }) {
  return (
    <div className="feature-card" data-aos="fade-up" data-aos-delay={dataAosDelay}>
      <div className="feature-card__icon-wrap">
        <span className="material-symbols-outlined feature-card__icon">{feature.icon}</span>
      </div>
      <h3 className="feature-card__title">{feature.title}</h3>
      <p className="feature-card__desc">{feature.desc}</p>
    </div>
  )
}
