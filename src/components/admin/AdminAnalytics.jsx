import { useEffect, useState } from "react"
import { collection, onSnapshot } from "firebase/firestore"
import { db } from "../../firebase"
import { Bar, Doughnut } from "react-chartjs-2"
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
} from "chart.js"
import { useTheme } from "../../context/ThemeContext"
import "./AdminAnalytics.css"

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)
const COLORES = ["#2563ff", "#00c896", "#ff7a1a", "#a855f7", "#ff2d78", "#ffd23f"]

function contarPor(items, campo) {
    const conteo = {}
    items.forEach((it) => {
        const clave = it[campo] || "Sin dato"
        conteo[clave] = (conteo[clave] || 0) + 1
    })
    return conteo
}

function useColoresTema(tema) {
    const [colores, setColores] = useState({ texto: "#1a1c1a", grid: "#c3c6d7", superficie: "#ffffff" })

    useEffect(() => {
        const estilos = getComputedStyle(document.documentElement)
        setColores({
            texto: estilos.getPropertyValue("--on-surface-var").trim() || "#1a1c1a",
            grid: estilos.getPropertyValue("--outline-var").trim() || "#c3c6d7",
            superficie: estilos.getPropertyValue("--surface").trim() || "#ffffff",
        })
    }, [tema])

    return colores
}

export default function AdminAnalytics() {
    const { tema } = useTheme()
    const colores = useColoresTema(tema)

    const [rutas, setRutas] = useState([])
    const [eventos, setEventos] = useState([])
    const [usuarios, setUsuarios] = useState([])
    const [opiniones, setOpiniones] = useState([])

    useEffect(() => {
        const unsubs = [
            onSnapshot(collection(db, "rutas"), (s) => setRutas(s.docs.map((d) => d.data()))),
            onSnapshot(collection(db, "eventos"), (s) => setEventos(s.docs.map((d) => d.data()))),
            onSnapshot(collection(db, "usuarios"), (s) => setUsuarios(s.docs.map((d) => d.data()))),
            onSnapshot(collection(db, "opiniones"), (s) => setOpiniones(s.docs.map((d) => d.data()))),
        ]
        return () => unsubs.forEach((u) => u())
    }, [])

    const rutasPorDificultad = contarPor(rutas, "dificultad")
    const usuariosPorRol = contarPor(usuarios, "rol")
    const estrellasConteo = [1, 2, 3, 4, 5].reduce((acc, n) => {
        acc[n] = opiniones.filter((o) => o.estrellas === n).length
        return acc
    }, {})
    const cuposPorEvento = eventos.reduce((acc, e) => {
        acc[e.titulo || "Evento"] = Number(e.cupos) || 0
        return acc
    }, {})

    const opcionesBarra = {
        responsive: true,
        plugins: {
            legend: { labels: { color: colores.texto } },
        },
        scales: {
            x: { ticks: { color: colores.texto }, grid: { color: colores.grid } },
            y: { ticks: { color: colores.texto }, grid: { color: colores.grid } },
        },
    }

    const opcionesDona = {
        responsive: true,
        plugins: {
            legend: { labels: { color: colores.texto } },
        },
    }

    const dona = (data) => ({
        labels: data.labels,
        datasets: [{ data: data.valores, backgroundColor: COLORES, borderColor: colores.superficie, borderWidth: 2 }],
    })

    return (
        <div className="analytics-grid">
            <div className="analytics-card">
                <h3>Rutas por dificultad</h3>
                <Bar
                    key={`rutas-${tema}`}
                    data={{
                        labels: Object.keys(rutasPorDificultad),
                        datasets: [{ label: "Rutas", data: Object.values(rutasPorDificultad), backgroundColor: COLORES }],
                    }}
                    options={opcionesBarra}
                />
            </div>

            <div className="analytics-card">
                <h3>Distribución de estrellas en opiniones</h3>
                <Doughnut
                    key={`estrellas-${tema}`}
                    data={dona({ labels: Object.keys(estrellasConteo).map((n) => `${n} ★`), valores: Object.values(estrellasConteo) })}
                    options={opcionesDona}
                />
            </div>

            <div className="analytics-card">
                <h3>Cupos por evento</h3>
                <Bar
                    key={`cupos-${tema}`}
                    data={{
                        labels: Object.keys(cuposPorEvento),
                        datasets: [{ label: "Cupos", data: Object.values(cuposPorEvento), backgroundColor: COLORES }],
                    }}
                    options={opcionesBarra}
                />
            </div>
        </div>
    )
}