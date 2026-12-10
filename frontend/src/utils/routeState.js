const PREFIX = "aquinomas_"

export function guardarEstado(clave, valor) {
    try {
        sessionStorage.setItem(PREFIX + clave, JSON.stringify(valor))
    } catch {
    }
}

export function leerEstado(clave, valorPorDefecto) {
    try {
        const raw = sessionStorage.getItem(PREFIX + clave)
        return raw !== null ? JSON.parse(raw) : valorPorDefecto
    } catch {
        return valorPorDefecto
    }
}

export function borrarEstado(clave) {
    try {
        sessionStorage.removeItem(PREFIX + clave)
    } catch {
        // no-op
    }
}