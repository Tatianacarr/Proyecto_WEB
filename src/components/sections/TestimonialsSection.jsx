import "./TestimonialsSection.css"
import { Swiper, SwiperSlide } from "swiper/react"
import { Autoplay } from "swiper/modules"
import "swiper/css"
import SectionHeader from "../atoms/SectionHeader"
import TestimonialCard from "../atoms/TestimonialCard"

function asegurarMinimo(arr, minimo = 6) {
  if (arr.length === 0) return arr
  const resultado = [...arr]
  while (resultado.length < minimo) resultado.push(...arr)
  return resultado
}

export default function TestimonialsSection({ testimonios }) {
  const seis = testimonios.slice(0, 6)
  const filaA = seis.slice(0, 3)
  const filaB = seis.slice(3, 6)
  const filaAExt = asegurarMinimo(filaA)
  const filaBExt = asegurarMinimo(filaB)

  return (
    <section className="section section--surface" id="opiniones">
      <div className="container">
        <SectionHeader dataAos="fade-up" title="La voz de la montaña" subtitle="Voces de quienes recorren nuestros senderos." />
      </div>

      {filaA.length > 0 && (
        <div className="container testimonials-carousel">
          <Swiper
            modules={[Autoplay]}
            loop={filaA.length > 2}
            speed={4000}
            autoplay={{ delay: 0, disableOnInteraction: false, pauseOnMouseEnter: true }}
            spaceBetween={24}
            slidesPerView={1}
            breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
          >
            {filaAExt.map((t, i) => (
              <SwiperSlide key={`${t.id}-${i}`}><TestimonialCard testimonio={t} dataAosDelay={i * 100} /></SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}

      {filaB.length > 0 && (
        <div className="container testimonials-carousel testimonials-carousel--reverse">
          <Swiper
            modules={[Autoplay]}
            loop={filaB.length > 2}
            speed={4000}
            autoplay={{ delay: 0, disableOnInteraction: false, pauseOnMouseEnter: true, reverseDirection: true }}
            spaceBetween={24}
            slidesPerView={1}
            breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
          >
            {filaBExt.map((t, i) => (
              <SwiperSlide key={`${t.id}-${i}`}>
                <TestimonialCard testimonio={t} dataAosDelay={i * 100} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
    </section>
  )
}