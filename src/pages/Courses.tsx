import CoursesSection from "../components/sections/CoursesSection";
import { Sparkles, ArrowDown } from "lucide-react";
import { motion } from "motion/react";

export default function Courses() {
  const handleScroll = () => {
    const el = document.getElementById("cursos");
    if (el) {
      const yOffset = -85;
      const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div id="courses-page" className="flex flex-col bg-calido">
      {/* Immersive Header */}
      <section className="bg-negro text-white pt-32 pb-20 sm:pt-40 sm:pb-28 relative overflow-hidden border-b border-dorado/15">
        <div className="absolute top-0 right-0 w-80 h-80 bg-bamboo/15 rounded-full blur-3xl -z-10"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col gap-6 max-w-3xl">
          <span className="font-mono text-xs tracking-[0.3em] uppercase text-dorado block">
            Nuestros Ritmos
          </span>
          <h1 className="font-sans font-black text-4xl sm:text-5xl lg:text-7xl tracking-tight leading-none text-calido">
            Clases que Inspiran <br />
            Confianza y Elegancia
          </h1>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-xl font-light">
            En Bamboo nos enorgullece ofrecer metodologías exclusivas estructuradas por niveles progresivos. Ya sea tu primera vez bailando o busques perfeccionar tu técnica para el escenario social, tenemos un lugar diseñado para ti.
          </p>
          <button
            onClick={handleScroll}
            className="w-fit flex items-center gap-2 bg-transparent hover:bg-white/5 text-dorado border border-dorado/40 py-2.5 px-5 rounded-full transition-colors cursor-pointer text-xs font-mono uppercase tracking-widest mt-4"
          >
            <span>Ver listado de ritmos</span>
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </button>
        </div>
      </section>

      {/* Courses Section with interactive long description modal */}
      <CoursesSection />

      {/* Philosophy banner */}
      <section className="bg-calido text-negro pb-24 sm:pb-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-white border border-gray-100 p-8 sm:p-12 rounded-3xl shadow-xl max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="font-mono text-[10px] tracking-wider text-secundario uppercase block mb-2">Metodología de Alto Nivel</span>
              <h3 className="font-sans font-bold text-xl sm:text-2xl text-negro mb-4">Pedagogía Bamboo</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed font-light">
                Nuestras clases respetan la anatomía del movimiento. Aprenderás a dominar el compás musical mediante ejercicios de disociación rítmica individuales antes de integrarlos con la conexión de pareja. De esta manera, minimizamos la frustración y aceleramos tu soltura de forma natural y elegante.
              </p>
            </div>
            <div className="flex flex-col gap-4 border-t md:border-t-0 md:border-l border-gray-100 pt-6 md:pt-0 md:pl-8">
              <div className="flex gap-3 items-start">
                <Sparkles className="w-5 h-5 text-dorado shrink-0" />
                <div>
                  <h4 className="font-sans font-bold text-sm text-negro">Salsa Social Progresiva</h4>
                  <p className="text-gray-400 text-[11px] leading-relaxed mt-0.5">Control del tiempo, mambo rítmico, giros fluidos y estilo libre.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <Sparkles className="w-5 h-5 text-dorado shrink-0" />
                <div>
                  <h4 className="font-sans font-bold text-sm text-negro">Bachata Dominicana & Sensual</h4>
                  <p className="text-gray-400 text-[11px] leading-relaxed mt-0.5">Disociación corporal, control del peso, ondas fluidas y juegos de pie rítmicos.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
