import "./StatsSection.css"
import { Fragment } from "react"

export default function StatsSection({ stats }) {
  return (
    <div className="stats-wrap">
      <div className="stats-card">
        {stats.map((item, index) => (
          <Fragment key={item.label}>
            <div className="stats-item" data-aos="fade-up" data-aos-delay={index * 100}>
              <span className={`material-symbols-outlined stats-item__icon ${item.iconClass}`}>{item.icon}</span>
              <strong className="stats-item__value">{item.value}</strong>
              <span className="stats-item__label">{item.label}</span>
            </div>
            {index < stats.length - 1 ? <div className="stats-divider"></div> : null}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
