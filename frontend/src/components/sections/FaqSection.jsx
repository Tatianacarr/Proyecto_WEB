import "./FaqSection.css"
import SectionHeader from "../atoms/SectionHeader"
import FaqItem from "../atoms/FaqItem"

export default function FaqSection({ faqItems }) {
  return (
    <section className="section section--surface" id="faq">
      <div className="container container--narrow">
        <SectionHeader title="Preguntas Frecuentes" />
        <div className="faq-list">
          {faqItems.map((item, index) => (
            <FaqItem key={item.q} item={item} dataAosDelay={index * 100} />
          ))}
        </div>
      </div>
    </section>
  )
}
