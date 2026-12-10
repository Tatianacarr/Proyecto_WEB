import "./FaqItem.css"
export default function FaqItem({ item, dataAosDelay }) {
  return (
    <details className="faq-item" data-aos="fade-up" data-aos-delay={dataAosDelay}>
      <summary className="faq-item__summary">
        {item.q}
        <span className="faq-item__icon material-symbols-outlined">add</span>
      </summary>
      <p className="faq-item__answer">{item.a}</p>
    </details>
  )
}
