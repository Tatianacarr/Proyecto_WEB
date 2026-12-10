import { createPortal } from "react-dom"
import "./ConfirmModal.css"

export default function ConfirmModal({ open, title = "Confirmar", message, confirmLabel = "Sí, continuar", cancelLabel = "Cancelar", danger = true, onConfirm, onCancel }) {
    if (!open) return null
    return createPortal(
        <div className="confirm-modal" onClick={onCancel}>
            <div className="confirm-modal__panel" onClick={(e) => e.stopPropagation()}>
                <div className="confirm-modal__icon">
                    <span className="material-symbols-outlined">{danger ? "warning" : "help"}</span>
                </div>
                <h3 className="confirm-modal__title">{title}</h3>
                <p className="confirm-modal__msg">{message}</p>
                <div className="confirm-modal__actions">
                    <button className="btn btn--ghost" onClick={onCancel}>{cancelLabel}</button>
                    <button className={`btn ${danger ? "confirm-modal__btn-danger" : "btn--primary"}`} onClick={onConfirm}>{confirmLabel}</button>
                </div>
            </div>
        </div>,
        document.body
    )
}