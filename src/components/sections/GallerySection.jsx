import "./GallerySection.css"
import { Swiper, SwiperSlide } from "swiper/react"
import { Navigation, Pagination, Autoplay, EffectCoverflow } from "swiper/modules"
import "swiper/css"
import "swiper/css/navigation"
import "swiper/css/pagination"
import "swiper/css/effect-coverflow"
import SectionHeader from "../atoms/SectionHeader"

export default function GallerySection({ rutas }) {
  return (
    <section className="section section--light" id="galeria">
      <div className="container">
        <SectionHeader
          dataAos="fade-up"
          title="Galería de Lugares"
          subtitle="Un vistazo a los paisajes que te esperan en los Andes de Quito."
        />
      </div>

      <div className="carousel">
        <Swiper
          modules={[Navigation, Pagination, Autoplay, EffectCoverflow]}
          loop
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          effect="coverflow"
          coverflowEffect={{
            rotate: 20,
            stretch: 0,
            depth: 140,
            modifier: 1,
            slideShadows: false,
          }}
          centeredSlides
          spaceBetween={16}
          breakpoints={{
            0: { slidesPerView: 1 },
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
        >
          {rutas.map((ruta) => (
            <SwiperSlide key={ruta.id}>
              <div style={{ position: "relative", height: "340px", padding: "0 0.5rem" }}>
                <img src={ruta.imgUrl || ruta.img} alt={ruta.nombre} className="carousel__img" loading="lazy" />
                <div className="carousel__caption">
                  <span className="carousel__name">{ruta.nombre}</span>
                  <span className="carousel__alt">{ruta.altitud} · {ruta.dificultad}</span>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}
