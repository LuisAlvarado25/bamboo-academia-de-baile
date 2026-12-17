import { motion } from "motion/react";
import { Calendar, Play, ChevronDown, CheckCircle2, ShieldCheck, Award } from "lucide-react";
import heroBg from "../../assets/images/hero_tres.webp";
import { HERO_AVISO } from "../../config/academia";

export default function Hero() {
  const handleScrollDown = () => {
    const nextSection = document.getElementById("bamboo-section");
    if (nextSection) {
      const yOffset = -85;
      const y = nextSection.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const handleCoursesClick = () => {
    const coursesSection = document.getElementById("cursos");
    if (coursesSection) {
      const yOffset = -85;
      const y = coursesSection.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const handleAgendaClick = () => {
    const contactSection = document.getElementById("contacto");
    if (contactSection) {
      const yOffset = -85;
      const y = contactSection.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div
      id="hero"
      className="relative min-h-screen w-full flex items-center overflow-hidden bg-negro pt-24 sm:pt-32 pb-16 sm:pb-24"
    >
      {/* Background Image with optimized layout */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${heroBg})`,
        }}
      />

      {/* Modern Radial and Linear Dark Gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-negro/90 via-negro/50 to-negro/10"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-negro via-transparent to-negro/30"></div>
      <div className="absolute inset-0 bg-bamboo/10 mix-blend-overlay"></div>

      {/* Main Content Area */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full pt-4 sm:pt-6 flex flex-col justify-between pb-8">
        <div></div> {/* Spacer for layout alignment */}

        {/* Hero layout wrapper with right-side editorial decorative elements */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
          {/* Hero Copy (aligned left) */}
          <div className="col-span-1 lg:col-span-12 flex flex-col gap-4 md:gap-6" id="hero-headlines">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex flex-col gap-4"
            >
              {/* Premium Courses Start Badge */}
              <div className="inline-flex items-center gap-2 bg-[#07482D] border border-dorado/30 px-4 py-1.5 rounded-full text-[10px] sm:text-xs text-white font-mono uppercase tracking-widest w-fit shadow-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>{HERO_AVISO.antes} <strong className="text-dorado font-bold">{HERO_AVISO.destacado}</strong> {HERO_AVISO.despues}</span>
              </div>

              <h1 className="font-sans font-black text-3xl sm:text-4.5xl md:text-5.5xl tracking-tight text-white leading-[1.1]">
                No vienes solo <br />
                a aprender pasos. <br />
                <span className="text-dorado block mt-2 font-black">
                  Vienes a descubrir que sí puedes bailar.
                </span>
              </h1>
            </motion.div>

            {/* Neon Blue Accent Line */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="w-8 h-[3px] bg-cyan-400 rounded-full my-2 origin-left"
            />

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="text-sm sm:text-base md:text-lg text-gray-300 leading-relaxed max-w-xl font-sans font-light tracking-wide"
            >
              Aprende Salsa, Bachata y Cumbia en un espacio diseñado para desarrollar confianza, disciplina y disfrutar cada momento del camino.
            </motion.p>

            {/* Action Buttons styled like Apple/Linear UI */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              className="flex flex-wrap gap-4 items-center"
              id="hero-actions"
            >
              <button
                onClick={handleAgendaClick}
                className="flex items-center gap-2.5 bg-dorado hover:bg-dorado-hover text-[#181818] font-bold px-6 py-3.5 rounded-full transition-all duration-300 hover:shadow-2xl hover:shadow-dorado/25 cursor-pointer text-xs uppercase tracking-widest"
                id="hero-agenda-btn"
              >
                <Calendar className="w-3.5 h-3.5 text-[#181818]" />
                AGENDA TU CLASE
              </button>

              <button
                onClick={handleScrollDown}
                className="flex items-center gap-2.5 bg-transparent hover:bg-white text-white hover:text-negro font-bold px-6 py-3.5 rounded-full border border-white/20 transition-all duration-300 cursor-pointer text-xs uppercase tracking-widest hover:border-white"
                id="hero-courses-btn"
              >
                CONOCE BAMBOO
              </button>
            </motion.div>
          </div>
        </div>

        {/* Footer / Features bar inside Hero (matches the exact UI design reference) */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-6 border-t border-white/10 mt-12 w-full">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10 text-xs sm:text-sm text-gray-300 font-sans font-light">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-dorado" />
              <div>
                <p className="font-semibold text-calido leading-tight">Para todos</p>
                <p className="text-gray-400 text-xs font-light">los niveles</p>
              </div>
            </div>
            <div className="h-6 w-[1px] bg-white/20 hidden sm:block"></div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-dorado" />
              <div>
                <p className="font-semibold text-calido leading-tight">Ambiente</p>
                <p className="text-gray-400 text-xs font-light">acogedor</p>
              </div>
            </div>
            <div className="h-6 w-[1px] bg-white/20 hidden sm:block"></div>
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-dorado" />
              <div>
                <p className="font-semibold text-calido leading-tight">Instructores</p>
                <p className="text-gray-400 text-xs font-light">profesionales</p>
              </div>
            </div>
          </div>

          {/* Elegant Scroll Down Indicator */}
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            onClick={handleScrollDown}
            className="flex flex-col items-center gap-2 cursor-pointer text-gray-400 hover:text-dorado transition-colors"
            id="hero-scroll-indicator"
          >
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gray-400 text-right">DESCUBRE MÁS</span>
            <div className="w-[24px] h-[38px] border border-gray-500 rounded-full flex items-start justify-center p-1.5">
              <div className="w-1.5 h-1.5 bg-dorado rounded-full"></div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
