import "./ThemeToggle.css"
import { useTheme } from "../context/ThemeContext"

export default function ThemeToggle() {
  const { tema, toggleTema } = useTheme()

  return (
    <button
      className="theme-toggle"
      onClick={toggleTema}
      aria-label="Cambiar tema"
      title={tema === "dark" ? "Modo claro" : "Modo oscuro"}
    >
      <span className="material-symbols-outlined">
        {tema === "dark" ? "light_mode" : "dark_mode"}
      </span>
    </button>
  )
}
