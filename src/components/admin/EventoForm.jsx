import { useState } from "react"
import DifficultyPicker from "./DifficultyPicker"
import LocationPicker from "./LocationPicker"
import styles from "../../pages/AdminDashboard.module.css"

const DIFICULTADES = [
    { label: "Fácil", badgeClass: "easy" },
    { label: "Fácil-Moderada", badgeClass: "easy-moderate" },
    { label: "Moderada", badgeClass: "moderate" },
    { label: "Moderada-Difícil", badgeClass: "moderate-hard" },
    { label: "Difícil", badgeClass: "hard" },
]

function toDatetimeLocal(fechaISO) {
    if (!fechaISO) return ""
    const d = new Date(fechaISO)
    if (isNaN(d)) return ""
    const pad = (n) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function formatearFechaDisplay(datetimeLocal) {
    if (!datetimeLocal) return ""
    const d = new Date(datetimeLocal)
    if (isNaN(d)) return datetimeLocal
    const dias = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
    const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
    const pad = (n) => String(n).padStart(2, "0")
    return `${dias[d.getDay()]} ${d.getDate()} ${meses[d.getMonth()]} · ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function EventoForm({ inicial, onGuardar, onCancelar, cargando }) {
    const [form, setForm] = useState({
        titulo: inicial.titulo || "",
        fechaISO: inicial.fechaISO || toDatetimeLocal(inicial.fecha) || "",
        lugar: inicial.lugar || "",
        lat: inicial.lat || null,
        lng: inicial.lng || null,
        cupos: inicial.cupos || "",
        precio: inicial.precioNumero ?? (inicial.precio && inicial.precio !== "Gratis" ? Number(String(inicial.precio).replace(/[^0-9.]/g, "")) : ""),
        esFree: inicial.esFree === true || inicial.esFree === "true",
        dificultad: inicial.dificultad || "Fácil",
        badgeClass: inicial.badgeClass || "easy",
    })

    function actualizar(campo, valor) { setForm((f) => ({ ...f, [campo]: valor })) }

    function handleGuardar() {
        onGuardar({
            titulo: form.titulo,
            fecha: formatearFechaDisplay(form.fechaISO),
            fechaISO: form.fechaISO,
            lugar: form.lugar,
            lat: form.lat,
            lng: form.lng,
            cupos: Number(form.cupos) || 0,
            esFree: form.esFree,
            precio: form.esFree ? "Gratis" : `$${Number(form.precio || 0).toFixed(2)}`,
            dificultad: form.dificultad,
            badgeClass: form.badgeClass,
        })
    }

    return (
        <div className={styles.formCrud}>
            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Título del evento</label>
                <input className={styles.formInput} value={form.titulo} maxLength={80} onChange={(e) => actualizar("titulo", e.target.value)} />
            </div>

            <div className={styles.formGrupoCorto}>
                <label className={styles.formLabel}>Fecha y hora</label>
                <input type="datetime-local" className={styles.formInput} value={form.fechaISO} onChange={(e) => actualizar("fechaISO", e.target.value)} />
            </div>

            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Punto de encuentro</label>
                <LocationPicker
                    lat={form.lat} lng={form.lng} direccion={form.lugar}
                    onChange={({ lat, lng, direccion }) => setForm((f) => ({ ...f, lat, lng, lugar: direccion }))}
                />
            </div>

            <div className={styles.formFila}>
    <div className={styles.formGrupoCorto}>
        <label className={styles.formLabel}>Cupos totales</label>
        <input type="number" min="0" max="500" className={styles.formInput} value={form.cupos} onChange={(e) => actualizar("cupos", e.target.value.slice(0, 4))} />
    </div>

    <div className={styles.formGrupoCorto}>
        <label className={styles.formLabel}>¿Es gratis?</label>
        <div className={styles.toggleRow}>
            <button type="button" className={`${styles.toggleBtn} ${form.esFree ? styles.toggleBtnActive : ""}`} onClick={() => actualizar("esFree", true)}>Sí</button>
            <button type="button" className={`${styles.toggleBtn} ${!form.esFree ? styles.toggleBtnActive : ""}`} onClick={() => actualizar("esFree", false)}>No</button>
        </div>
    </div>

    {!form.esFree && (
        <div className={styles.formGrupoCorto}>
            <label className={styles.formLabel}>Precio (USD)</label>
            <input type="number" min="0" step="0.5" className={styles.formInput} value={form.precio} onChange={(e) => actualizar("precio", e.target.value)} />
        </div>
    )}
</div>

            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Dificultad</label>
                <DifficultyPicker value={form.dificultad} options={DIFICULTADES} onChange={({ dificultad, badgeClass }) => setForm((f) => ({ ...f, dificultad, badgeClass }))} />
            </div>

            <div className={styles.formAcciones}>
                <button className="btn btn--primary" onClick={handleGuardar} disabled={cargando}>{cargando ? "Guardando..." : "Guardar"}</button>
                <button className="btn btn--ghost" onClick={onCancelar}>Cancelar</button>
            </div>
        </div>
    )
}