const modules = import.meta.glob("./img/*.webp", { eager: true, import: "default" })

const routeImages = Object.fromEntries(
  Object.entries(modules).map(([path, url]) => {
    const filename = path.split("/").pop()
    return [filename, url]
  }),
)

export function resolveRutaImg(filename) {
  return filename ? routeImages[filename] : undefined
}

export default routeImages
