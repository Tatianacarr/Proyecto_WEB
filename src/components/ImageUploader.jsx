import { useRef, useState } from "react";
import "./ImageUploader.css";

const MAX_DIMENSION = 800;
const JPEG_QUALITY = 0.75;

function comprimirImagen(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("No se pudo leer el archivo"));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () =>
                reject(new Error("El archivo no es una imagen válida"));
            img.onload = () => {
                let { width, height } = img;
                if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
                    const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
                    width = Math.round(width * ratio);
                    height = Math.round(height * ratio);
                }
                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                canvas.getContext("2d").drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

export default function ImageUploader({
    value,
    onChange,
    label = "Foto",
    shape = "circle",
}) {
    const inputRef = useRef(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    async function handleFile(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setError("Selecciona un archivo de imagen válido");
            return;
        }
        if (file.size > 8 * 1024 * 1024) {
            setError("La imagen es muy pesada (máx. 8MB)");
            return;
        }
        setError("");
        setCargando(true);
        try {
            const dataUrl = await comprimirImagen(file);
            onChange(dataUrl);
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
            e.target.value = "";
        }
    }

    return (
        <div className="image-uploader">
            <div
                className={`image-uploader__preview image-uploader__preview--${shape}`}
            >
                {value ? (
                    <img src={value} alt={label} />
                ) : (
                    <span className="material-symbols-outlined">image</span>
                )}
            </div>
            <div className="image-uploader__actions">
                <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => inputRef.current?.click()}
                    disabled={cargando}
                >
                    {cargando ? "Procesando..." : value ? "Cambiar foto" : "Subir foto"}
                </button>
                {value && (
                    <button
                        type="button"
                        className="image-uploader__remove"
                        onClick={() => onChange("")}
                    >
                        Quitar
                    </button>
                )}
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFile}
                />
            </div>
            {error && <p className="image-uploader__error">{error}</p>}
        </div>
    );
}
