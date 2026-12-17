import { motion } from "motion/react";
import { ACADEMY_SCHEDULES } from "../../data/mockData";
import { CalendarDays, Clock, MapPin, Sparkles } from "lucide-react";

export default function ScheduleSection() {
  return (
    <section 
      id="horarios" 
      className="bg-calido text-negro py-14 sm:py-20 border-t border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12" id="schedule-header">
          <div>
            <span className="font-mono text-xs tracking-[0.3em] uppercase text-dorado bg-bamboo/10 px-4.5 py-1.5 rounded-full border border-dorado/15 inline-block mb-4">
              Planifica tu semana
            </span>
            <h2 className="font-sans font-black text-4xl sm:text-6xl text-negro tracking-tight leading-[1.1]">
              Nuestros Horarios
            </h2>
            <p className="font-sans text-base sm:text-lg text-gray-500 font-light mt-3 tracking-wide">
              Clases de <span className="font-semibold text-dorado">Salsa</span>, <span className="font-semibold text-dorado">Bachata</span> y <span className="font-semibold text-dorado">Cumbia</span>
            </p>
          </div>
          <p className="text-gray-500 text-sm max-w-md font-light leading-relaxed border-l-2 border-dorado/30 pl-5 py-2">
            Nuestros horarios nocturnos y de fin de semana están planeados específicamente para profesionales y estudiantes, facilitando un escape ideal para desestresarte y ejercitarte de manera orgánica y divertida.
          </p>
        </div>

        {/* Schedules Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8" id="schedule-cards-grid">
          {ACADEMY_SCHEDULES.map((day, idx) => (
            <motion.div
              key={day.dayName}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group"
            >
              {/* Top Day Badge */}
              <div>
                <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                  <span className="font-sans font-extrabold text-lg text-negro tracking-wider group-hover:text-dorado transition-colors">
                    {day.dayName}
                  </span>
                  <CalendarDays className="w-5 h-5 text-gray-300 group-hover:text-bamboo transition-colors" />
                </div>

                {/* Day Classes */}
                <div className="flex flex-col gap-5">
                  {day.classes.map((cls, classIdx) => (
                    <div 
                      key={classIdx}
                      className="flex flex-col gap-2 relative pl-3 border-l-2 border-bamboo/30 hover:border-bamboo transition-colors"
                    >
                      <span className="font-sans font-bold text-sm text-negro leading-snug">
                        {cls.courseName}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 font-mono">
                        <Clock className="w-3.5 h-3.5 text-dorado shrink-0" />
                        <span>{cls.time}</span>
                      </div>
                      <span className={`text-[10px] font-mono tracking-widest uppercase font-semibold w-fit px-2 py-0.5 rounded ${
                        cls.level === "Principiante" 
                          ? "bg-bamboo/10 text-bamboo-light" 
                          : cls.level === "Intermedio" 
                            ? "bg-dorado/15 text-dorado" 
                            : "bg-secundario/10 text-secundario"
                      }`}>
                        {cls.level}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer accent */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-bamboo via-dorado to-secundario opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </motion.div>
          ))}
        </div>

        {/* Informative Note banner */}
        <div className="mt-16 bg-white border border-gray-100 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm" id="schedule-location-info">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-bamboo/10 rounded-full flex items-center justify-center shrink-0">
              <MapPin className="w-6 h-6 text-bamboo" />
            </div>
            <div>
              <p className="font-sans font-bold text-sm text-negro">¿Dónde se imparten las clases?</p>
              <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">
                Todas nuestras sesiones presenciales semanales se realizan en las instalaciones del <strong className="text-negro">YMCA León</strong>.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const el = document.getElementById("contacto");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-bamboo hover:text-dorado transition-colors group cursor-pointer"
          >
            <Sparkles className="w-4 h-4 animate-spin-slow text-dorado" />
            <span>Reservar mi espacio en clase</span>
          </button>
        </div>
      </div>
    </section>
  );
}
