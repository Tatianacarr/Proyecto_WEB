import "./DifficultyPicker.css"

const COLORES = {
    easy: { bg: "var(--sec-fixed)", color: "#364b46" },
    "easy-moderate": { bg: "#d9e8c9", color: "#4a5a2a" },
    moderate: { bg: "var(--tertiary-fixed)", color: "#7d2d00" },
    "moderate-hard": { bg: "#f2c9a8", color: "#803300" },
    hard: { bg: "var(--error-container)", color: "#93000a" },
}

export default function DifficultyPicker({ value, onChange, options }) {
    return (
        <div className="difficulty-picker">
            {options.map((opt) => {
                const active = value === opt.label
                const c = COLORES[opt.badgeClass] || COLORES.moderate
                return (
                    <button
                        type="button"
                        key={opt.label}
                        className="difficulty-picker__btn"
                        style={active ? { background: c.bg, color: c.color, borderColor: "transparent" } : undefined}
                        onClick={() => onChange({ dificultad: opt.label, badgeClass: opt.badgeClass })}
                    >
                        {opt.label}
                    </button>
                )
            })}
        </div>
    )
}