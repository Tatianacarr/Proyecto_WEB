import { createPortal } from "react-dom"
import "./DetalleModal.css"

export default function DetalleModal({ open, title, subtitle, onClose, children }) {
    if (!open) return null
    return createPortal(
        <div className="detalle-modal" onClick={onClose}>
            <div className="detalle-modal__panel" onClick={(e) => e.stopPropagation()}>
                <div className="detalle-modal__header">
                    <div>
                        <h3 className="detalle-modal__title">{title}</h3>
                        {subtitle && <p className="detalle-modal__subtitle">{subtitle}</p>}
                    </div>
                    <button className="detalle-modal__close" onClick={onClose}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
                <div className="detalle-modal__body">
                    {children}
                </div>
            </div>
        </div>,
        document.body
    )
}