import { Link, useNavigate } from "react-router-dom";
import { Instagram, Facebook, Phone, MapPin, Mail, Clock } from "lucide-react";
import Logo from "./Logo";

export default function Footer() {
  const navigate = useNavigate();

  const handleLinkClick = (path: string, sectionId?: string) => {
    if (sectionId && window.location.pathname === "/") {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(path);
      if (sectionId) {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    }
  };

  return (
    <footer id="footer" className="bg-negro text-white pt-20 pb-10 border-t border-dorado/15">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
        {/* Brand Column */}
        <div className="flex flex-col gap-6" id="footer-brand-col">
          <div 
            onClick={() => handleLinkClick("/")}
            className="flex items-center gap-2 cursor-pointer group w-fit"
          >
            <Logo 
              className="w-11 h-11" 
              isDarkBackground={true} 
            />
          </div>
          <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
            Un espacio creado para descubrir tu potencial, ganar confianza y disfrutar del baile en una comunidad apasionada, profesional y elegante.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://www.instagram.com/bamboo.academia"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full border border-gray-800 flex items-center justify-center text-gray-400 hover:text-dorado hover:border-dorado transition-all duration-300"
              aria-label="Instagram"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <a
              href="https://www.facebook.com/profile.php?id=61581702504476"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full border border-gray-800 flex items-center justify-center text-gray-400 hover:text-dorado hover:border-dorado transition-all duration-300"
              aria-label="Facebook"
            >
              <Facebook className="w-5 h-5" />
            </a>
            <a
              href="https://wa.me/524777210130?text=Hola%20Bamboo%20Baile,%20me%20gustar%C3%ADa%20agendar%20mi%20clase%20de%20baile%20en%20Le%C3%B3n"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full border border-gray-800 flex items-center justify-center text-gray-400 hover:text-dorado hover:border-dorado transition-all duration-300"
              aria-label="WhatsApp"
            >
              <Phone className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Quick Links Column */}
        <div className="flex flex-col gap-5" id="footer-links-col">
          <h4 className="font-sans font-semibold text-dorado uppercase tracking-wider text-xs">
            Nuestra Academia
          </h4>
          <ul className="flex flex-col gap-3 text-sm text-gray-400">
            <li>
              <button 
                onClick={() => handleLinkClick("/", "hero")}
                className="hover:text-dorado transition-colors cursor-pointer text-left"
              >
                Inicio
              </button>
            </li>
            <li>
              <button 
                onClick={() => handleLinkClick("/cursos", "cursos")}
                className="hover:text-dorado transition-colors cursor-pointer text-left"
              >
                Nuestros Cursos
              </button>
            </li>
            <li>
              <button 
                onClick={() => handleLinkClick("/horarios", "horarios")}
                className="hover:text-dorado transition-colors cursor-pointer text-left"
              >
                Horarios y Días
              </button>
            </li>
            <li>
              <button 
                onClick={() => handleLinkClick("/practica")}
                className="hover:text-dorado transition-colors cursor-pointer text-left"
              >
                Práctica en Casa (Alumnos)
              </button>
            </li>
            <li>
              <button 
                onClick={() => handleLinkClick("/blog", "blog")}
                className="hover:text-dorado transition-colors cursor-pointer text-left"
              >
                Artículos del Blog
              </button>
            </li>
          </ul>
        </div>

        {/* Contact Info Column */}
        <div className="flex flex-col gap-5" id="footer-contact-col">
          <h4 className="font-sans font-semibold text-dorado uppercase tracking-wider text-xs">
            Contacto y Soporte
          </h4>
          <ul className="flex flex-col gap-4 text-sm text-gray-400">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-dorado shrink-0 mt-0.5" />
              <span>YMCA León, León, Guanajuato, México</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-dorado shrink-0" />
              <a href="https://wa.me/524777210130" className="hover:text-dorado transition-colors">
                +52 477 721 0130
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-dorado shrink-0" />
              <a href="mailto:bamboo170325@gmail.com" className="hover:text-dorado transition-colors">
                bamboo170325@gmail.com
              </a>
            </li>
          </ul>
        </div>

        {/* Schedule & Atmosphere Column */}
        <div className="flex flex-col gap-5" id="footer-hours-col">
          <h4 className="font-sans font-semibold text-dorado uppercase tracking-wider text-xs">
            Horas de Atención
          </h4>
          <ul className="flex flex-col gap-3 text-sm text-gray-400">
            <li className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-dorado shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-white">Lunes a Viernes</p>
                <p className="text-xs">7:00 PM - 10:00 PM</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-dorado shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-white">Sábados</p>
                <p className="text-xs">4:00 PM - 8:00 PM</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-gray-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
        <p>© {new Date().getFullYear()} Bamboo Academia de Baile. Todos los derechos reservados.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Política de Privacidad</a>
          <a href="#" className="hover:text-white transition-colors">Términos de Servicio</a>
        </div>
      </div>
    </footer>
  );
}
