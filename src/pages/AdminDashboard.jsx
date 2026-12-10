import { useEffect, useState } from "react"
import { guardarEstado, leerEstado } from "../utils/routeState"
import {
  collection, onSnapshot, deleteDoc, doc,
  addDoc, updateDoc, serverTimestamp
} from "firebase/firestore"
import { db } from "../firebase"
import styles from "./AdminDashboard.module.css"
import { toast } from "react-toastify"
import EventoForm from "../components/admin/EventoForm"
import RutaForm from "../components/admin/RutaForm"
import ConfirmModal from "../components/ConfirmModal"
import DetalleModal from "../components/DetalleModal"
import AdminAnalytics from "../components/admin/AdminAnalytics"

const SECCIONES = ["Rutas", "Eventos", "Usuarios", "Opiniones", "Contactos", "Analíticas"]
const COLECCIONES = {
  Rutas: "rutas", Eventos: "eventos", Usuarios: "usuarios",
  Opiniones: "opiniones", Contactos: "mensajes"
}
const CAMPOS_OCULTOS = ["id", "userId", "rutaId", "uid"]
const CAMPOS_IMAGEN = ["fotoPerfil", "userFoto", "imgUrl", "foto"]



const CAMPOS = {
  rutas: [
    { key: "nombre", label: "Nombre", type: "text" },
    { key: "imgUrl", label: "URL de imagen", type: "text" },
    { key: "dificultad", label: "Dificultad", type: "text" },
    { key: "badgeClass", label: "Badge (easy/moderate/hard)", type: "text" },
    { key: "altitud", label: "Altitud (ej: 4,784 msnm)", type: "text" },
    { key: "distancia", label: "Distancia (ej: 8–10 km)", type: "text" },
    { key: "tiempo", label: "Tiempo (ej: 4–6 h)", type: "text" },
    { key: "temporada", label: "Temporada", type: "text" },
    { key: "desc", label: "Descripción corta", type: "textarea" },
    { key: "descripcion", label: "Descripción completa", type: "textarea" },
    { key: "tip", label: "Tip", type: "textarea" },
  ],
  eventos: [
    { key: "titulo", label: "Título del evento", type: "text" },
    { key: "fecha", label: "Fecha (ej: Sáb 14 Jun · 07:00)", type: "text" },
    { key: "lugar", label: "Lugar / punto de encuentro", type: "text" },
    { key: "cupos", label: "Cupos totales", type: "number" },
    { key: "precio", label: "Precio (ej: $15.00 o Gratis)", type: "text" },
    { key: "esFree", label: "¿Es gratis? (true/false)", type: "text" },
    { key: "dificultad", label: "Dificultad", type: "text" },
    { key: "badgeClass", label: "Badge (easy/moderate/hard)", type: "text" },
  ],
}

//Lectura + expandibles
const SOLO_LECTURA = ["mensajes"]
const EDICION_DESHABILITADA = ["usuarios", "opiniones", "mensajes"]

function campoVacio(campos) {
  return Object.fromEntries(campos.map(c => [c.key, ""]))
}

const RESUMEN_POR_COLECCION = {
  rutas: (item) => ({
    titulo: item.nombre,
    subtitulo: item.dificultad,
  }),
  eventos: (item) => ({
    titulo: item.titulo,
    subtitulo: item.fecha || item.lugar,
  }),
  usuarios: (item) => ({
    titulo: item.nombre || item.email,
    subtitulo: item.email ? `${item.email} · ${item.rol || "usuario"}` : item.rol,
  }),
  opiniones: (item) => ({
    titulo: item.userNombre || "Usuario anónimo",
    subtitulo: [item.rutaNombre, item.estrellas != null ? "★".repeat(item.estrellas) : null]
      .filter(Boolean)
      .join(" · "),
  }),
  mensajes: (item) => ({
    titulo: item.nombre || item.correo,
    subtitulo: item.asunto || item.correo,
  }),
}

function resumenItem(colNombre, item) {
  const resolver = RESUMEN_POR_COLECCION[colNombre]
  const resultado = resolver ? resolver(item) : {}
  return {
    titulo: resultado.titulo || item.nombre || item.titulo || item.id,
    subtitulo: resultado.subtitulo || item.id,
  }
}


function DetalleItem({ item }) {
  const tieneCoords = item.lat != null && item.lng != null && item.lat !== "" && item.lng !== ""
  return (
    <div className={styles.detalle}>
      {tieneCoords && (
        <div className={styles.detalleRow}>
          <span className={styles.detalleClave}>ubicación</span>
          <span className={styles.detalleValor}>
            📍 Coordenadas guardadas: {Number(item.lat).toFixed(5)}, {Number(item.lng).toFixed(5)}
          </span>
        </div>
      )}
      {Object.entries(item)
        .filter(([k]) => !CAMPOS_OCULTOS.includes(k))
        .filter(([k]) => !(tieneCoords && (k === "lat" || k === "lng")))
        .map(([k, v]) => {
          const esImagen = CAMPOS_IMAGEN.includes(k) && typeof v === "string" && v.trim() !== ""
          return (
            <div key={k} className={styles.detalleRow}>
              <span className={styles.detalleClave}>{k}</span>
              {esImagen ? (
                <img
                  src={v}
                  alt={k}
                  className={styles.detalleImg}
                  onError={(e) => { e.currentTarget.src = "/favicon.svg" }}
                />
              ) : (
                <span className={styles.detalleValor}>
                  {(() => {
                    if (typeof v === "object" && v !== null) {
                      return v.seconds ? new Date(v.seconds * 1000).toLocaleString("es-EC") : JSON.stringify(v)
                    }
                    const s = String(v ?? "")
                    return s.length > 140 ? s.slice(0, 140) + "…" : s
                  })()}
                </span>
              )}

            </div>
          )

        })}

    </div>
  )
}

function FormCrud({ campos, inicial, onGuardar, onCancelar, cargando }) {
  const [form, setForm] = useState(inicial)
  return (
    <div className={styles.formCrud}>
      {campos.map(c => (
        <div key={c.key} className={styles.formGrupo}>
          <label className={styles.formLabel}>{c.label}</label>
          {c.type === "textarea" ? (
            <textarea
              className={styles.formInput}
              value={form[c.key] ?? ""}
              onChange={e => setForm(f => ({ ...f, [c.key]: e.target.value }))}
              rows={3}
              maxLength={c.maxLength || 800}
            />
          ) : (
            <input
              className={styles.formInput}
              type={c.type}
              value={form[c.key] ?? ""}
              onChange={e => setForm(f => ({ ...f, [c.key]: e.target.value }))}
              maxLength={c.type === "number" ? undefined : (c.maxLength || 150)}
            />
          )}
        </div>
      ))}
      <div className={styles.formAcciones}>
        <button className="btn btn--primary" onClick={() => onGuardar(form)} disabled={cargando}>
          {cargando ? "Guardando..." : "Guardar"}
        </button>
        <button className="btn btn--ghost" onClick={onCancelar}>Cancelar</button>
      </div>
    </div>
  )
}

export default function AdminDashboard({ onNavigate }) {
const [seccion, setSeccion] = useState(() => leerEstado("adminSeccion", "Rutas"))

useEffect(() => {
  guardarEstado("adminSeccion", seccion)
}, [seccion])
  const [datos, setDatos] = useState([])
  const [detalleItem, setDetalleItem] = useState(null)
  const [editando, setEditando] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [confirmId, setConfirmId] = useState(null)

  const esAnaliticas = seccion === "Analíticas"
  const colNombre = COLECCIONES[seccion]
  const campos = CAMPOS[colNombre] || []
  const soloLectura = SOLO_LECTURA.includes(colNombre)
  const sinEdicion = EDICION_DESHABILITADA.includes(colNombre)

  useEffect(() => {
    setDetalleItem(null)
    setEditando(null)

    // "Analíticas" no tiene colección propia: no intentes suscribirte a Firestore
    if (!colNombre) {
      setDatos([])
      return
    }

    const unsub = onSnapshot(collection(db, colNombre), (snap) => {
      setDatos(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsub
  }, [seccion, colNombre])

  async function eliminarConfirmado() {
    const id = confirmId
    setConfirmId(null)
    try {
      await deleteDoc(doc(db, colNombre, id))
      toast.success("Elemento eliminado")
    } catch (err) {
      toast.error("Error al eliminar: " + err.message)
    }
  }

  async function guardar(form) {
    setCargando(true)
    try {
      if (editando === "nuevo") {
        await addDoc(collection(db, colNombre), { ...form, creadoEn: serverTimestamp() })
        toast.success("Elemento creado")
      } else {
        const { id: _id, ...resto } = form
        await updateDoc(doc(db, colNombre, editando), resto)
        toast.success("Cambios guardados")
      }
      setEditando(null)
    } catch (err) {
      toast.error("Error al guardar: " + err.message)
    } finally {
      setCargando(false)
    }
  }

  function handleRowClick(item) {
    if (sinEdicion) {
      setDetalleItem(item)
    } else {
      setEditando(item.id)
      setDetalleItem(null)
    }
  }

  function renderForm(inicial, onGuardar, onCancelar) {
    if (colNombre === "eventos") return <EventoForm inicial={inicial} onGuardar={onGuardar} onCancelar={onCancelar} cargando={cargando} />
    if (colNombre === "rutas") return <RutaForm inicial={inicial} onGuardar={onGuardar} onCancelar={onCancelar} cargando={cargando} />
    return <FormCrud campos={campos} inicial={inicial} onGuardar={onGuardar} onCancelar={onCancelar} cargando={cargando} />
  }

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <button className={styles.logoBtn} onClick={() => onNavigate("home")}>
          ← Regresar
        </button>
        <nav className={styles.nav}>
          {SECCIONES.map((s) => (
            <button
              key={s}
              className={`${styles.navItem} ${seccion === s ? styles.navItemActive : ""}`}
              onClick={() => setSeccion(s)}
            >
              {s}
            </button>
          ))}
        </nav>
      </aside>

      <main className={styles.content}>
        <div className={styles.tituloRow}>
          <h1 className={styles.titulo}>Panel Admin — {seccion}</h1>
          {!esAnaliticas && !sinEdicion && editando !== "nuevo" && (
            <button className="btn btn--primary" onClick={() => { setEditando("nuevo"); setExpandido(null) }}>
              + Nuevo
            </button>
          )}
        </div>

        {esAnaliticas ? (
          <AdminAnalytics />
        ) : (
          <>
            {editando === "nuevo" &&
              renderForm(campoVacio(campos),
                guardar, () =>
                setEditando(null))}

            <div className={styles.tabla}>
              {datos.length === 0 ? (
                <p className={styles.vacio}>No hay datos en esta colección.</p>
              ) : (
datos.map((item) => {
  const { titulo, subtitulo } = resumenItem(colNombre, item)
  return (
    <div
      key={item.id}
      className={`${styles.filaWrap} ${editando === item.id ? styles.filaWrapAncho : ""}`}
    >

      <div className={styles.fila} onClick={() => handleRowClick(item)} style={{ cursor: "pointer" }}>

        <div className={styles.filaInfo}>
          <strong>{titulo}</strong>
          <span className={styles.filaId}>{subtitulo}</span>
        </div>
        <div className={styles.filaAcciones} onClick={e => e.stopPropagation()}>
          {!sinEdicion && (
            <button className={styles.btnEditar} onClick={() => { setEditando(item.id); setDetalleItem(null) }}>
              <span className="material-symbols-outlined">edit</span>
            </button>
          )}
          <button className={styles.btnEliminar} onClick={() => setConfirmId(item.id)}>
            <span className="material-symbols-outlined">delete</span>
          </button>
          {sinEdicion && (
            <span className={styles.chevron}>
              <span className="material-symbols-outlined">visibility</span>
            </span>
          )}
        </div>
      </div>

      {editando === item.id && renderForm(item, guardar, () => setEditando(null))}
    </div>

  )
})
              )}
            </div>
          </>
        )}
      </main>
      <DetalleModal
        open={!!detalleItem}
        title={detalleItem ? resumenItem(colNombre, detalleItem).titulo : ""}
        subtitle={detalleItem ? resumenItem(colNombre, detalleItem).subtitulo : ""}
        onClose={() => setDetalleItem(null)}
      >
        {detalleItem && <DetalleItem item={detalleItem} />}
      </DetalleModal>
      <ConfirmModal
        open={!!confirmId}
        title={colNombre === "usuarios" ? "Eliminar usuario" : "Eliminar elemento"}
        message={colNombre === "usuarios" ? "¿Eliminar este usuario de la base de datos? Su cuenta de acceso permanecerá activa." : "¿Eliminar este elemento?"}
        confirmLabel="Sí, eliminar"
        onCancel={() => setConfirmId(null)}
        onConfirm={eliminarConfirmado}
      />
    </div>
  )
}