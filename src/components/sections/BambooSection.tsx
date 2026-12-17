import { motion } from "motion/react";

export default function BambooSection() {
  return (
    <section 
      id="bamboo-section" 
      className="bg-calido text-negro py-14 sm:py-20 overflow-hidden border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header - Editorial Style */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12" id="bamboo-intro-grid">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <span className="font-mono text-xs tracking-[0.25em] uppercase text-secundario block mb-3 font-bold">
              Nuestra Esencia
            </span>
            <h2 className="font-sans font-black text-4xl sm:text-5xl tracking-tight text-negro leading-tight">
              Mucho más que una <br />
              <span className="text-bamboo font-bold">academia de baile.</span>
            </h2>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-7 flex items-center"
          >
            <p className="text-gray-600 text-base sm:text-lg font-light leading-relaxed max-w-2xl">
              Nacimos bajo la firme convicción de que el baile es un catalizador para el crecimiento personal, la disciplina y el bienestar emocional. En Bamboo, no solo te enseñamos a contar tiempos y marcar pasos; creamos un espacio seguro donde el error es parte del proceso y la confianza se construye paso a paso, compás tras compás.
            </p>
          </motion.div>
        </div>
 
        {/* Quote Block */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="bg-bamboo text-calido p-12 sm:p-16 rounded-3xl border border-dorado/20 shadow-xl relative overflow-hidden" 
          id="bamboo-quote-block"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-secundario/10 rounded-full blur-3xl -z-10"></div>
          <div className="max-w-3xl mx-auto text-center flex flex-col gap-6">
            <span className="font-mono text-xs tracking-[0.3em] uppercase text-dorado">Crecer en Comunidad</span>
            <p className="font-sans text-2xl sm:text-4xl leading-relaxed font-medium text-white tracking-tight">
              "En la danza, no hay errores, solo variaciones creativas. En Bamboo, diseñamos un espacio donde tu mente descansa y tu cuerpo se atreve a brillar con elegancia."
            </p>
            <div className="h-0.5 w-16 bg-dorado mx-auto my-2"></div>
            <div>
              <p className="font-sans font-bold tracking-wider text-sm uppercase text-white">P.º de Los Quetzales 105, Col.San Isidro</p>
              <p className="text-xs text-gray-400 font-mono tracking-wide mt-1">YMCA León, Gto.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
