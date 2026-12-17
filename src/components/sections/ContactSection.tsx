import { MapPin, Phone, Mail, Instagram, Facebook } from "lucide-react";

export default function ContactSection() {
  const whatsAppLink = "https://wa.me/524777210130?text=Hola%20Bamboo%20Baile,%20me%20gustar%C3%ADa%20agendar%20mi%20clase%20de%20baile%20en%20Le%C3%B3n";

  return (
    <section 
      id="contacto" 
      className="bg-white text-negro py-14 sm:py-20 border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16" id="contact-main-grid">
          
          {/* Info Side (Column 1-5) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-12" id="contact-info-col">
            <div className="flex flex-col gap-5">
              <span className="font-mono text-xs tracking-[0.25em] uppercase text-dorado block font-bold">
                Comienza hoy
              </span>
              <h2 className="font-sans font-black text-4xl sm:text-6xl tracking-tight leading-[1.1] text-negro">
                Inicia tu Camino <br />
                <span className="text-bamboo">Baila con Nosotros</span>
              </h2>
              <p className="text-gray-500 text-base font-light leading-relaxed max-w-sm mt-3">
                ¿Tienes dudas sobre los niveles, ropa para clase o accesos? Escríbenos o visítanos directamente en el salón de baile de YMCA León.
              </p>
            </div>

            {/* Direct Information List */}
            <div className="flex flex-col gap-7 font-sans">
              {/* Address */}
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-calido rounded-xl border border-gray-100 flex items-center justify-center text-bamboo shrink-0 shadow-sm">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-negro uppercase tracking-wider">Nuestra Ubicación</h4>
                  <p className="text-gray-500 text-xs sm:text-sm mt-1.5 leading-relaxed">
                    YMCA León, León, Guanajuato, México
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-calido rounded-xl border border-gray-100 flex items-center justify-center text-bamboo shrink-0 shadow-sm">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-negro uppercase tracking-wider">WhatsApp Directo</h4>
                  <p className="text-gray-500 text-xs sm:text-sm mt-1.5">
                    <a 
                      href={whatsAppLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="hover:text-dorado transition-colors font-bold text-negro underline underline-offset-4"
                    >
                      +52 477 721 0130
                    </a>
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-calido rounded-xl border border-gray-100 flex items-center justify-center text-bamboo shrink-0 shadow-sm">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-negro uppercase tracking-wider">Correo Electrónico</h4>
                  <p className="text-gray-500 text-xs sm:text-sm mt-1.5">
                    <a href="mailto:bamboo170325@gmail.com" className="hover:text-dorado transition-colors font-bold text-negro underline underline-offset-4">bamboo170325@gmail.com</a>
                  </p>
                </div>
              </div>
            </div>

            {/* Follow Us / Networks */}
            <div className="flex flex-col gap-4">
              <span className="font-mono text-[10px] tracking-widest text-gray-400 uppercase font-bold">Síguenos en redes</span>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.instagram.com/bamboo.academia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:text-bamboo hover:border-bamboo hover:bg-calido/35 transition-all duration-300 shadow-sm"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  href="https://www.facebook.com/profile.php?id=61581702504476"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:text-bamboo hover:border-bamboo hover:bg-calido/35 transition-all duration-300 shadow-sm"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Form Side replaced with WhatsApp Direct CTA */}
          <div className="lg:col-span-7 bg-[#07482D] text-white p-8 sm:p-14 rounded-3xl border border-dorado/20 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[480px]" id="contact-whatsapp-col">
            {/* Background ambient lighting */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#00665A]/40 rounded-full blur-3xl -z-10"></div>
            
            <div className="flex flex-col gap-6 relative z-10">
              <span className="font-mono text-xs tracking-[0.3em] uppercase text-dorado block font-bold">
                Reserva Instantánea
              </span>
              <h3 className="font-sans text-4xl sm:text-5xl font-black tracking-tight leading-tight text-white">
                ¿Listo para tu <br />
                <span className="text-dorado">Primera Clase?</span>
              </h3>
              <p className="text-gray-300 text-sm sm:text-base font-light leading-relaxed max-w-xl">
                Hemos simplificado nuestro proceso de reserva para brindarte la mejor atención. Ya no necesitas llenar formularios: haz clic en el botón inferior para abrir un chat de WhatsApp con nuestro equipo. Agendaremos tu clase de inmediato y resolveremos todas tus dudas.
              </p>

              <div className="flex flex-col gap-4 mt-2 bg-black/20 p-6 rounded-2xl border border-white/5 font-sans">
                <h4 className="text-xs font-mono tracking-wider uppercase text-dorado font-extrabold">¿Cómo funciona?</h4>
                <ol className="text-xs text-gray-300 flex flex-col gap-3 list-decimal list-inside font-light">
                  <li>Haz clic en <strong className="text-white font-semibold">"Agendar por WhatsApp"</strong>.</li>
                  <li>Se abrirá un chat directo con nuestro equipo con un mensaje pre-configurado.</li>
                  <li>Confirma la fecha y horario de tu interés, y ¡tu lugar quedará reservado!</li>
                </ol>
              </div>
            </div>

            <div className="mt-10 relative z-10">
              <a
                href={whatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#25D366] hover:bg-[#20ba56] text-white font-bold py-4.5 px-8 rounded-2xl transition-all duration-300 hover:shadow-2xl hover:shadow-[#25D366]/25 flex items-center justify-center gap-3 cursor-pointer text-center text-xs sm:text-sm tracking-widest uppercase whatsapp-pulse shadow-lg"
                id="contact-whatsapp-btn"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.634-1.011-5.11-2.861-6.963C16.63 1.94 14.154.918 11.52.918c-5.438 0-9.863 4.417-9.867 9.855-.001 1.83.49 3.61 1.422 5.176l-1.018 3.718 3.825-.998zM18.156 14.8c-.33-.164-1.951-.955-2.253-1.062-.3-.11-.52-.164-.737.164-.216.327-.837 1.062-1.025 1.28-.19.216-.377.245-.707.08-.33-.164-1.393-.513-2.653-1.635-.98-.873-1.643-1.952-1.835-2.28-.19-.327-.02-.504.145-.668.148-.148.33-.377.495-.566.164-.19.219-.327.33-.545.11-.216.055-.407-.027-.57-.082-.164-.737-1.758-1.01-2.407-.266-.643-.535-.555-.737-.565-.19-.01-.407-.01-.624-.01-.217 0-.57.08-.87.407-.3.327-1.14 1.115-1.14 2.72 0 1.605 1.17 3.155 1.33 3.375.164.217 2.3 3.493 5.56 4.896.776.33 1.383.528 1.855.678.78.247 1.49.21 2.05.127.625-.093 1.95-.795 2.224-1.558.275-.76.275-1.41.19-1.556-.082-.14-.3-.21-.63-.375z" />
                </svg>
                <span>Agendar por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Premium Graphic Location Map Area */}
        <div className="mt-20 relative h-[450px] w-full rounded-3xl overflow-hidden border border-gray-100 shadow-xl flex flex-col justify-end" id="contact-map-canvas">
          {/* Embedded Google Map */}
          <div className="w-full h-full absolute inset-0 z-0">
            <iframe 
              src="https://maps.google.com/maps?q=P.º%20de%20Los%20Quetzales%20105,%20San%20Isidro,%20León%20de%20los%20Aldama,%20Gto.&t=&z=16&ie=UTF8&iwloc=&output=embed"
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full grayscale-[20%] hover:grayscale-0 transition-all duration-500"
            ></iframe>
          </div>

          {/* Overlaid Premium Info Card */}
          <div className="relative z-10 m-6 bg-negro/95 backdrop-blur-md text-white p-6 rounded-2xl border border-white/10 max-w-sm shadow-2xl flex flex-col gap-4 self-start md:m-8">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-bamboo/20 border border-dorado/30 rounded-xl flex items-center justify-center text-dorado shrink-0">
                <MapPin className="w-5 h-5 text-dorado" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-lg text-calido leading-tight">Salón Bamboo León</h3>
                <p className="text-gray-400 font-mono text-[10px] tracking-wider uppercase mt-1">YMCA LEÓN • SEDE CENTRAL</p>
              </div>
            </div>

            <div className="text-xs text-gray-300 leading-relaxed font-light">
              <p className="font-medium text-white mb-0.5">P.º de Los Quetzales 105</p>
              <p>San Isidro, 37685 León de los Aldama, Gto., México</p>
            </div>

            <a
              href="https://share.google/Q0bXF4umRRftP8hTy"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-dorado hover:bg-dorado-hover text-[#181818] font-bold text-center py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all hover:scale-[1.02] active:scale-[0.98] inline-block shadow-md"
            >
              Cómo llegar (Google Maps)
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
