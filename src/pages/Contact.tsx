import ContactSection from "../components/sections/ContactSection";

export default function Contact() {
  return (
    <div id="contact-page" className="flex flex-col bg-calido">
       {/* Standalone Immersive Header */}
       <section className="bg-negro text-white pt-32 pb-20 sm:pt-40 sm:pb-28 relative overflow-hidden border-b border-dorado/15">
        <div className="absolute top-0 right-0 w-80 h-80 bg-bamboo/15 rounded-full blur-3xl -z-10"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col gap-6 max-w-3xl">
          <span className="font-mono text-xs tracking-[0.3em] uppercase text-dorado block">
            Contacto
          </span>
          <h1 className="font-sans font-black text-4xl sm:text-5xl lg:text-7xl tracking-tight leading-none text-calido">
            Hablemos de tu Próximo Paso
          </h1>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-xl font-light">
            ¿Quieres unirte a nuestro grupo de baile o tienes dudas sobre costos, pases y promociones presenciales? Comunícate directamente con nuestro equipo. ¡Resolveremos todas tus inquietudes de inmediato!
          </p>
        </div>
      </section>

      {/* Main Contact Section Component */}
      <ContactSection />
    </div>
  );
}
