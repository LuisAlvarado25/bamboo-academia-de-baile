import ScheduleSection from "../components/sections/ScheduleSection";
import { Sparkles, Calendar } from "lucide-react";

export default function Schedule() {
  return (
    <div id="schedule-page" className="flex flex-col bg-calido">
      {/* Immersive Page Header */}
      <section className="bg-negro text-white pt-32 pb-20 sm:pt-40 sm:pb-28 relative overflow-hidden border-b border-dorado/15">
        <div className="absolute top-0 right-0 w-80 h-80 bg-secundario/15 rounded-full blur-3xl -z-10"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col gap-6 max-w-3xl">
          <span className="font-mono text-xs tracking-[0.3em] uppercase text-dorado bg-bamboo/20 px-4.5 py-1.5 rounded-full border border-dorado/20 w-fit">
            Planifica tu semana
          </span>
          <h1 className="font-sans font-black text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-none text-calido">
            Encuentra tu Clase <br />
            y Libera tu Ritmo
          </h1>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-xl font-light">
            Consulta los días y horas de nuestras clases presenciales de Salsa, Bachata y Cumbia en León. Contamos con flexibilidad de horarios para que puedas aprender a tu propio ritmo, adaptándolo a tus actividades profesionales.
          </p>
        </div>
      </section>

      {/* Full Schedules Section */}
      <ScheduleSection />

      {/* Guide to your first class */}
      <section className="bg-white text-negro py-20 sm:py-24">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="font-mono text-[10px] tracking-widest text-secundario uppercase block mb-2">Preguntas Frecuentes</span>
            <h3 className="font-sans font-bold text-2xl sm:text-3xl text-negro">¿Cómo asistir a tu primera clase?</h3>
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed font-light mt-3">
              Todo lo que necesitas saber antes de ingresar a nuestro salón de baile.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 font-sans text-sm">
            <div className="flex flex-col gap-2">
              <h4 className="font-bold text-negro">1. ¿Necesito traer pareja?</h4>
              <p className="text-gray-500 font-light leading-relaxed">
                ¡Absolutamente no! Durante la clase realizamos dinámicas de rotación constante de parejas. Esto mejora tu agilidad para bailar con cualquier persona en el ámbito social y te ayuda a conocer gente nueva.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="font-bold text-negro">2. ¿Qué calzado y ropa debo usar?</h4>
              <p className="text-gray-500 font-light leading-relaxed">
                Ven con ropa cómoda que te permita moverte libremente. Para tu primera clase, usa zapatos o tenis con suela lisa que te faciliten pivotar y girar sin frenar excesivamente las rodillas.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="font-bold text-negro">3. ¿Puedo ver una clase antes de inscribirme?</h4>
              <p className="text-gray-500 font-light leading-relaxed">
                No manejamos clase de prueba, pero tenemos una clase muestra en video de Salsa, Bachata y Cumbia. Escríbenos por WhatsApp y te mandamos el código para verla.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="font-bold text-negro">4. ¿Y si tengo dos pies izquierdos?</h4>
              <p className="text-gray-500 font-light leading-relaxed">
                Ese es nuestro mito favorito. El baile no es un don milagroso; es pura coordinación y oído rítmico que cualquiera puede desarrollar mediante práctica constante y una buena guía profesional. ¡Estás a salvo con nosotros!
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
