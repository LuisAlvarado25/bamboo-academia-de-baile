import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Logo from "./Logo";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const navLinks = [
    { name: "Inicio", path: "/", sectionId: "hero" },
    { name: "Cursos", path: "/cursos", sectionId: "cursos" },
    { name: "Horarios", path: "/horarios", sectionId: "horarios" },
    { name: "Práctica en Casa", path: "/practica", sectionId: null },
    { name: "Blog", path: "/blog", sectionId: "blog" },
    { name: "Contacto", path: "/contacto", sectionId: "contacto" },
  ];

  const handleNavClick = (link: { name: string; path: string; sectionId: string | null }) => {
    setIsMobileMenuOpen(false);
    if (link.sectionId && location.pathname === "/") {
      const element = document.getElementById(link.sectionId);
      if (element) {
        const yOffset = -85;
        const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    } else {
      navigate(link.path);
      // Wait for navigation and then scroll if sectionId is defined
      if (link.sectionId) {
        setTimeout(() => {
          const element = document.getElementById(link.sectionId!);
          if (element) {
            const yOffset = -85;
            const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
            window.scrollTo({ top: y, behavior: "smooth" });
          }
        }, 200);
      }
    }
  };

  const handleLogoClick = () => {
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      navigate("/");
    }
  };

  return (
    <nav
      id="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${
        isScrolled
          ? "bg-calido/95 backdrop-blur-md shadow-md py-3 text-negro border-b border-b-dorado/20"
          : "bg-[#181818]/85 backdrop-blur-md py-4 text-white border-b border-white/5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo Section */}
        <div 
          onClick={handleLogoClick}
          className="flex items-center gap-2 cursor-pointer group"
          id="navbar-logo"
        >
          <Logo 
            className="w-11 h-11" 
            isDarkBackground={!isScrolled} 
          />
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-8 font-sans font-medium text-sm">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <button
                key={link.name}
                onClick={() => handleNavClick(link)}
                className={`relative py-1 cursor-pointer hover:text-dorado transition-colors duration-300 ${
                  isActive ? "text-dorado" : ""
                }`}
              >
                {link.name}
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-dorado"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Action Button */}
        <div className="hidden lg:block">
          <button
            onClick={() => {
              const contactSec = document.getElementById("contacto");
              if (contactSec) {
                const yOffset = -85;
                const y = contactSec.getBoundingClientRect().top + window.scrollY + yOffset;
                window.scrollTo({ top: y, behavior: "smooth" });
              } else {
                navigate("/contacto");
              }
            }}
            className="flex items-center gap-2 bg-bamboo text-white text-xs font-mono font-bold uppercase tracking-widest px-6 py-3 rounded-full border border-dorado/30 glow-gold hover:bg-secundario hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            id="nav-agenda-btn"
          >
            <Calendar className="w-4 h-4 text-dorado animate-pulse" />
            Agenda tu clase
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="lg:hidden flex items-center">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-2 rounded-md ${
              isScrolled ? "text-negro" : "text-white"
            } hover:text-dorado transition-colors`}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden bg-calido text-negro border-b border-dorado/20 overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-6 flex flex-col gap-5">
              {navLinks.map((link) => (
  <Link
    key={link.name}
    to={link.path}
    onClick={() => setIsMobileMenuOpen(false)}
    className="text-left font-sans font-medium text-lg py-1 border-b border-gray-100 hover:text-dorado transition-colors duration-300"
  >
    {link.name}
  </Link>
))}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  const contactSec = document.getElementById("contacto");
                  if (contactSec) {
                    const yOffset = -85;
                    const y = contactSec.getBoundingClientRect().top + window.scrollY + yOffset;
                    window.scrollTo({ top: y, behavior: "smooth" });
                  } else {
                    navigate("/contacto");
                  }
                }}
                className="w-full flex items-center justify-center gap-2 bg-bamboo text-calido font-semibold py-3 rounded-full border border-dorado/30 mt-4 cursor-pointer"
              >
                <Calendar className="w-5 h-5 text-dorado" />
                Agenda tu clase
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
