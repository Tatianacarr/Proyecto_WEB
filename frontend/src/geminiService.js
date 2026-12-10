const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${API_KEY}`

const CONTEXTO = `Eres el asistente virtual de Aquí Nomás, una plataforma de rutas de senderismo
cerca de Quito, Ecuador. Ayudas a los usuarios con dudas sobre rutas, dificultad, clima,
equipo recomendado y funcionamiento del sitio. Responde en español, de forma breve y amigable.`

export async function preguntarGemini(mensajes) {
  if (!API_KEY) {
    throw new Error("Falta configurar VITE_GEMINI_API_KEY en el archivo .env")
  }

  const contents = mensajes.map((m) => ({
    role: m.autor === "bot" ? "model" : "user",
    parts: [{ text: m.texto }],
  }))

  const res = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: CONTEXTO }] },
      contents,
    }),
  })

  if (!res.ok) {
    throw new Error("No se pudo contactar al asistente")
  }

  const data = await res.json()
  const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text
  return texto || "No tengo una respuesta para eso todavía."
}
