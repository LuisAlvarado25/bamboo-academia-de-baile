import { useEffect, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import WhatsAppButton from "./components/layout/WhatsAppButton";

// Pages - carga diferida (code-splitting por ruta)
// Cada página se descarga solo cuando el usuario navega a ella,
// en vez de cargar todo el sitio de una sola vez.
const Home = lazy(() => import("./pages/Home"));
const Courses = lazy(() => import("./pages/Courses"));
const Schedule = lazy(() => import("./pages/Schedule"));
const PracticaEnCasa = lazy(() => import("./pages/PracticaEnCasa")); // Firebase Auth/Firestore solo carga aquí
const Blog = lazy(() => import("./pages/Blog"));
const Contact = lazy(() => import("./pages/Contact"));
const Muestra = lazy(() => import("./pages/Muestra")); // clase muestra con código

// Helper Component to reset scroll on route transition
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Fallback simple mientras carga cada página.
// No usa spinners pesados ni animaciones para no sumar más JS al camino crítico.
function PageLoadingFallback() {
  return <div className="min-h-screen bg-calido" aria-hidden="true" />;
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Scroll stabilizer */}
      <ScrollToTop />

      {/* Main Container */}
      <div className="flex flex-col min-h-screen bg-calido text-negro font-sans antialiased">
        
        {/* Navigation Bar */}
        <Navbar />

        {/* Page Switcher */}
        <main className="flex-grow">
          <Suspense fallback={<PageLoadingFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/cursos" element={<Courses />} />
              <Route path="/horarios" element={<Schedule />} />
              <Route path="/practica" element={<PracticaEnCasa />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/contacto" element={<Contact />} />
              <Route path="/muestra" element={<Muestra />} />
              {/* Fallback to Home */}
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </main>

        {/* Brand Footer */}
        <Footer />

        {/* Pulsing Floating WhatsApp Widget */}
        <WhatsAppButton />
        
      </div>
    </BrowserRouter>
  );
}