import { useEffect, useRef, useState } from "react"
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
const iconUrl = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png"
const iconRetinaUrl = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png"
const iconShadow = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"
import "./LocationPicker.css"

delete L.Icon.Default.prototype._getIconUrl

L.Marker.prototype.options.icon = L.icon({
    iconUrl,
    iconRetinaUrl,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
})

function ClickHandler({ onPick }) {
    useMapEvents({ click(e) { onPick(e.latlng.lat, e.latlng.lng) } })
    return null
}

function InvalidateOnMount() {
    const map = useMap()
    useEffect(() => {
        map.invalidateSize()

        const contenedor = map.getContainer()
        const observer = new ResizeObserver(() => map.invalidateSize())
        observer.observe(contenedor)

        return () => observer.disconnect()
    }, [map])
    return null
}

function FlyTo({ lat, lng }) {
    const map = useMap()
    useEffect(() => { if (lat && lng) map.flyTo([lat, lng], 15) }, [lat, lng])
    return null
}

export default function LocationPicker({ lat, lng, direccion, onChange }) {
    const [busqueda, setBusqueda] = useState(direccion || "")
    const [resultados, setResultados] = useState([])
    const [buscando, setBuscando] = useState(false)
    const timeoutRef = useRef(null)

    const centro = [lat || -0.1807, lng || -78.4678] // Quito por defecto

    async function buscarLugar(texto) {
        if (!texto.trim()) { setResultados([]); return }
        setBuscando(true)
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=ec&q=${encodeURIComponent(texto)}`
            )
            const data = await res.json()
            setResultados(data)
        } catch {
            setResultados([])
        } finally {
            setBuscando(false)
        }
    }

    function handleBusquedaChange(e) {
        const texto = e.target.value
        setBusqueda(texto)
        clearTimeout(timeoutRef.current)
        timeoutRef.current = setTimeout(() => buscarLugar(texto), 500)
    }

    function elegirResultado(r) {
        setBusqueda(r.display_name)
        setResultados([])
        onChange({ lat: Number(r.lat), lng: Number(r.lon), direccion: r.display_name })
    }

    function handleMapClick(clickLat, clickLng) {
        onChange({ lat: clickLat, lng: clickLng, direccion: busqueda })
    }

    return (
        <div className="location-picker">
            <div className="location-picker__search">
                <input
                    className="location-picker__input"
                    placeholder="Busca un lugar (ej: Teleférico de Quito)"
                    value={busqueda}
                    onChange={handleBusquedaChange}
                    maxLength={120}
                />
                {buscando && <span className="location-picker__loading">Buscando...</span>}
                {resultados.length > 0 && (
                    <ul className="location-picker__results">
                        {resultados.map((r) => (
                            <li key={r.place_id} onClick={() => elegirResultado(r)}>{r.display_name}</li>
                        ))}
                    </ul>
                )}
            </div>
            <div className="location-picker__map">
                <MapContainer center={centro} zoom={lat ? 15 : 11} style={{ height: "320px", width: "100%", borderRadius: "12px" }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <ClickHandler onPick={handleMapClick} />
                    <FlyTo lat={lat} lng={lng} />
                    <InvalidateOnMount />
                    {lat && lng && <Marker position={[lat, lng]} />}
                </MapContainer>
            </div>
            {lat != null && lng != null && !isNaN(Number(lat)) && !isNaN(Number(lng)) && (
                <p className="location-picker__coords">
                    📍 Coordenadas guardadas: {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}
                </p>
            )}
            <p className="location-picker__hint">Busca el nombre del lugar o haz clic directamente en el mapa para ajustar el punto exacto.</p>
        </div>
    )
}