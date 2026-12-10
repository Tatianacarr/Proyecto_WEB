import { useState } from "react"
import DifficultyPicker from "./DifficultyPicker"
import LocationPicker from "./LocationPicker"
import ImageUploader from "../ImageUploader"
import styles from "../../pages/AdminDashboard.module.css"
import { toast } from "react-toastify"

const DIFICULTADES = [
    { label: "Fácil", badgeClass: "easy" },
    { label: "Fácil-Moderada", badgeClass: "easy" },
    { label: "Moderada", badgeClass: "moderate" },
    { label: "Moderada-Difícil", badgeClass: "moderate" },
    { label: "Difícil", badgeClass: "hard" },
]

export default function RutaForm({ inicial, onGuardar, onCancelar, cargando }) {
    const [form, setForm] = useState({
        nombre: inicial.nombre || "",
        imgUrl: inicial.imgUrl || "",
        dificultad: inicial.dificultad || "Fácil",
        badgeClass: inicial.badgeClass || "easy",
        altitud: inicial.altitud || "",
        distancia: inicial.distancia ? (parseFloat(String(inicial.distancia).replace(",", ".")) || "") : "",
        tiempo: inicial.tiempo ? (parseFloat(String(inicial.tiempo).replace(",", ".")) || "") : "",
        temporada: inicial.temporada || "",
        lat: inicial.lat !== "" && inicial.lat != null ? Number(inicial.lat) : null,
        lng: inicial.lng !== "" && inicial.lng != null ? Number(inicial.lng) : null,
        lugarTexto: inicial.lugarTexto || "",
        desc: inicial.desc || "",
        descripcion: inicial.descripcion || "",
        tip: inicial.tip || "",
    })

    function actualizar(campo, valor) { setForm((f) => ({ ...f, [campo]: valor })) }

    return (
        <div className={styles.formCrud}>
            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Nombre</label>
                <input className={styles.formInput} maxLength={80} value={form.nombre} onChange={(e) => actualizar("nombre", e.target.value)} />
            </div>

            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Foto de la ruta</label>
                <ImageUploader value={form.imgUrl} onChange={(v) => actualizar("imgUrl", v)} shape="square" label="Foto de ruta" />
            </div>

            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Dificultad</label>
                <DifficultyPicker value={form.dificultad} options={DIFICULTADES} onChange={({ dificultad, badgeClass }) => setForm((f) => ({ ...f, dificultad, badgeClass }))} />
            </div>

            <div className={styles.formFila}>
                <div className={styles.formGrupoCorto}>
                    <label className={styles.formLabel}>Distancia (km)</label>
                    <input type="number" min="0" step="0.1" className={styles.formInput} value={form.distancia} onChange={(e) => actualizar("distancia", e.target.value)} />
                </div>
                <div className={styles.formGrupoCorto}>
                    <label className={styles.formLabel}>Tiempo (horas)</label>
                    <input type="number" min="0" step="0.5" className={styles.formInput} value={form.tiempo} onChange={(e) => actualizar("tiempo", e.target.value)} />
                </div>
                <div className={styles.formGrupoCorto}>
                    <label className={styles.formLabel}>Temporada</label>
                    <input className={styles.formInput} maxLength={40} value={form.temporada} onChange={(e) => actualizar("temporada", e.target.value)} />
                </div>
            </div>

            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Ubicación</label>
                <LocationPicker lat={form.lat} lng={form.lng} direccion={form.lugarTexto} onChange={({ lat, lng, direccion }) => setForm((f) => ({ ...f, lat, lng, lugarTexto: direccion }))} />
            </div>

            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Descripción corta</label>
                <textarea className={styles.formInput} rows={2} maxLength={200} value={form.desc} onChange={(e) => actualizar("desc", e.target.value)} />
            </div>
            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Descripción completa</label>
                <textarea className={styles.formInput} rows={4} maxLength={800} value={form.descripcion} onChange={(e) => actualizar("descripcion", e.target.value)} />
            </div>
            <div className={styles.formGrupo}>
                <label className={styles.formLabel}>Tip</label>
                <textarea className={styles.formInput} rows={2} maxLength={250} value={form.tip} onChange={(e) => actualizar("tip", e.target.value)} />
            </div>

            <div className={styles.formAcciones}>
                <button className="btn btn--primary" onClick={() => {
    if (!form.nombre.trim()) return toast.error("El nombre de la ruta es obligatorio")
    if (form.distancia === "" || form.tiempo === "") return toast.error("Completa distancia y tiempo")
    if (!form.lat || !form.lng) return toast.error("Selecciona la ubicación en el mapa")
    onGuardar({
        ...form,
        distancia: `${form.distancia} km`,
        tiempo: `${form.tiempo} h`,
    })
}} disabled={cargando}>{cargando ? "Guardando..." : "Guardar"}</button>
                <button className="btn btn--ghost" onClick={onCancelar}>Cancelar</button>
            </div>
        </div>
    )
}