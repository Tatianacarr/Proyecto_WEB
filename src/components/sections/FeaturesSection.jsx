import "./FeaturesSection.css"
import SectionHeader from "../atoms/SectionHeader"
import FeatureCard from "../atoms/FeatureCard"

export default function FeaturesSection({ features }) {
  return (
    <section className="section section--dark" id="features">
      <div className="container">
        <SectionHeader
          dataAos="fade-up"
          title="Todo para tu expedición"
          eyebrow="Herramientas"
          dark
          rulePrimary
        />
        <div className="features-grid">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} dataAosDelay={index * 100} />
          ))}
        </div>
      </div>
    </section>
  )
}
