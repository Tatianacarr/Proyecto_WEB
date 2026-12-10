import { useState } from "react";
import { createPortal } from "react-dom";
import "./PaymentModal.css";

export default function PaymentModal({ open, evento, onClose, onConfirm }) {
    const [form, setForm] = useState({
        nombre: "",
        numero: "",
        vencimiento: "",
        cvv: "",
    });
    const [procesando, setProcesando] = useState(false);
    const [error, setError] = useState("");

    if (!open) return null;

    function handleChange(e) {
        const { name, value } = e.target;
        let v = value;
        if (name === "numero")
            v = value
                .replace(/\D/g, "")
                .slice(0, 16)
                .replace(/(.{4})/g, "$1 ")
                .trim();
        if (name === "vencimiento")
            v = value
                .replace(/\D/g, "")
                .slice(0, 4)
                .replace(/(\d{2})(\d{0,2})/, (m, a, b) => (b ? `${a}/${b}` : a));
        if (name === "cvv") v = value.replace(/\D/g, "").slice(0, 3);
        setForm((f) => ({ ...f, [name]: v }));
    }

    async function handlePagar(e) {
        e.preventDefault();
        setError("");
        if (form.numero.replace(/\s/g, "").length < 16)
            return setError("Número de tarjeta inválido");
        const [mm, aa] = form.vencimiento.split("/");
        const mes = Number(mm);
        const anio = Number(aa);
        if (form.vencimiento.length < 5 || !mes || mes < 1 || mes > 12) {
            return setError("Fecha de vencimiento inválida");
        }
        const ahora = new Date();
        const anioActual = ahora.getFullYear() % 100;
        const mesActual = ahora.getMonth() + 1;
        if (anio < anioActual || (anio === anioActual && mes < mesActual)) {
            return setError("La tarjeta está vencida");
        }
        if (form.cvv.length < 3) return setError("CVV inválido");
        setProcesando(true);
        setTimeout(() => {
            setProcesando(false);
            onConfirm();
        }, 1200);
    }

    return createPortal(
        <div className="payment-modal" onClick={onClose}>
            <div
                className="payment-modal__panel"
                onClick={(e) => e.stopPropagation()}
            >
                <button className="payment-modal__close" onClick={onClose}>
                    ×
                </button>
                <p className="payment-modal__badge">
                    Pago simulado — no se realiza ningún cargo real
                </p>
                <h3 className="payment-modal__title">Confirmar inscripción</h3>
                <p className="payment-modal__evento">
                    {evento.titulo} — <strong>{evento.precio}</strong>
                </p>
                <form className="payment-modal__form" onSubmit={handlePagar}>
                    <label>Nombre en la tarjeta</label>
                    <input
                        name="nombre"
                        value={form.nombre}
                        onChange={handleChange}
                        maxLength={60}
                        required
                        placeholder="Como aparece en la tarjeta"
                    />
                    <label>Número de tarjeta</label>
                    <input
                        name="numero"
                        value={form.numero}
                        onChange={handleChange}
                        maxLength={19}
                        required
                        placeholder="0000 0000 0000 0000"
                        inputMode="numeric"
                    />
                    <div className="payment-modal__row">
                        <div>
                            <label>Vencimiento</label>
                            <input
                                name="vencimiento"
                                value={form.vencimiento}
                                onChange={handleChange}
                                maxLength={5}
                                required
                                placeholder="MM/AA"
                                inputMode="numeric"
                            />
                        </div>
                        <div>
                            <label>CVV</label>
                            <input
                                name="cvv"
                                value={form.cvv}
                                onChange={handleChange}
                                maxLength={3}
                                required
                                placeholder="123"
                                inputMode="numeric"
                            />
                        </div>
                    </div>
                    {error && <p className="payment-modal__error">{error}</p>}
                    <button
                        className="btn btn--primary btn--block"
                        type="submit"
                        disabled={procesando}
                    >
                        {procesando ? "Procesando pago..." : `Pagar ${evento.precio}`}
                    </button>
                </form>
            </div>
        </div>,
        document.body,
    );
}
