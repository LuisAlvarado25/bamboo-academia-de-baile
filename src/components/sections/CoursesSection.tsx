import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Clock, Award, Play, ArrowRight, BookOpen, Film } from "lucide-react";
import { PLAYLISTS } from "../../data/playlists";
import { ACADEMY_WHATSAPP } from "../../config/academia";
import { waLink } from "../../lib/membership";

interface Video {
  id: string;
  youtubeId: string;
  title: string;
  duration: string;
  thumbnail: string;
  status: string;
}

interface Playlist {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  genre: string;
  level: string;
  duration: string;
  videos: Video[];
}

export default function CoursesSection() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch("/api/youtube/playlists")
      .then((res) => {
        if (!res.ok) throw new Error("API response error");
        return res.json();
      })
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          const formatted = data.map((pl: any) => ({
            id: pl.id,
            title: pl.title,
            description: pl.description,
            thumbnail: pl.thumbnail,
            genre: pl.genre || pl.title,
            level: pl.level || "Nivel General",
            duration: pl.duration || "40 mins",
            videos: (pl.videos || pl.lessons || []).map((lesson: any, idx: number) => ({
              id: lesson.id || `v-${idx}`,
              youtubeId: lesson.youtubeId || lesson.videoId,
              title: lesson.title,
              duration: lesson.duration || "10:00",
              thumbnail: lesson.thumbnail || `https://img.youtube.com/vi/${lesson.youtubeId || lesson.videoId}/mqdefault.jpg`,
              status: idx === 0 ? "completado" : "disponible",
            }))
          }));
          setPlaylists(formatted);
        } else {
          throw new Error("Empty array returned from server");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.warn("Could not fetch playlists from API, using local fallback data:", err);
        try {
          const mapped: Playlist[] = PLAYLISTS.map((pl) => ({
            id: pl.id,
            title: pl.title,
            description: pl.description,
            thumbnail: pl.thumbnail,
            genre: pl.title,
            level: "Nivel General",
            duration: pl.duration || "40 mins",
            videos: pl.lessons.map((lesson, idx) => ({
              id: lesson.id,
              youtubeId: lesson.videoId,
              title: lesson.title,
              duration: lesson.duration,
              thumbnail: `https://img.youtube.com/vi/${lesson.videoId}/mqdefault.jpg`,
              status: idx === 0 ? "completado" : "disponible",
            }))
          }));
          setPlaylists(mapped);
        } catch (localErr) {
          console.error("Critical error mapping local fallback:", localErr);
          setError("Error al cargar las listas de reproducción.");
        }
        setLoading(false);
      });
  }, []);

  return (
    <section 
      id="cursos" 
      className="bg-white text-negro py-14 sm:py-20 border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-left max-w-3xl mb-14" id="courses-header">
          <span className="font-mono text-xs tracking-[0.3em] uppercase text-dorado block mb-4 font-bold">
            Formación Activa
          </span>
          <h2 className="font-sans font-black text-4xl sm:text-6xl tracking-tight text-negro leading-[1.1]">
            Práctica en casa <br />
           
          </h2>
          <p className="text-gray-500 text-base sm:text-lg mt-6 font-light leading-relaxed max-w-2xl">
           Explora nuestra biblioteca de pasos básicos y practica cuando quieras. Cada movimiento que perfecciones hoy será la base de todo lo que bailarás mañana.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="courses-loading">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex flex-col gap-6 bg-calido rounded-2xl p-6 border border-gray-100 animate-pulse">
                <div className="aspect-video w-full rounded-xl bg-gray-200"></div>
                <div className="h-6 w-2/3 bg-gray-200 rounded-md"></div>
                <div className="h-20 w-full bg-gray-200 rounded-md"></div>
                <div className="h-10 w-full bg-gray-200 rounded-md mt-4"></div>
              </div>
            ))}
          </div>
        )}

        {/* Error / Fallback Info */}
        {!loading && error && (
          <div className="mb-10 p-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl font-sans">
            {error}
          </div>
        )}

        {/* Dynamic Cards Grid */}
        {!loading && playlists.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10" id="courses-grid">
            {playlists.map((playlist) => (
              <motion.div
                key={playlist.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="group flex flex-col justify-between bg-calido rounded-2xl border border-gray-100 overflow-hidden hover:border-[#FAF8F4] hover:shadow-2xl transition-all duration-300 relative"
              >
                {/* Card Image Cover */}
                <div className="relative aspect-[16/10] overflow-hidden bg-black shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-70 group-hover:opacity-40 transition-opacity duration-300"></div>
                  <img
                    src={playlist.thumbnail}
                    alt={playlist.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute bottom-4 left-4 z-20 bg-[#FAF8F4] text-negro text-[10px] font-mono uppercase tracking-widest px-3 py-1 rounded-md font-bold">
                    {playlist.genre}
                  </span>
                  
                  {/* Videos Count Tag */}
                  <span className="absolute top-4 right-4 z-20 bg-black/85 backdrop-blur-md text-dorado text-[10px] font-mono uppercase tracking-widest px-3 py-1.5 rounded-md font-bold border border-dorado/20 flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5" />
                    <span>{playlist.videos?.length || 0} Videos</span>
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-8 flex-grow flex flex-col justify-between gap-6">
                  <div className="flex flex-col gap-3">
                    <h3 className="font-sans font-extrabold text-2xl text-negro leading-tight group-hover:text-bamboo transition-colors duration-300">
                      {playlist.title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed font-light line-clamp-3">
                      {playlist.description || "Sin descripción."}
                    </p>
                  </div>

                  {/* Meta details */}
                  <div className="flex flex-col gap-2.5 pt-5 border-t border-gray-200/60 text-xs text-gray-500 font-mono">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-dorado shrink-0" />
                      <span>Nivel: <strong className="text-negro font-bold">{playlist.level || "Nivel General"}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-secundario shrink-0" />
                      <span>Estimado: <strong className="text-negro font-bold">{playlist.duration || "40 mins"}</strong></span>
                    </div>
                  </div>

                  {/* CTA Button */}
                  {/* <button
                    onClick={() => setSelectedPlaylist(playlist)}
                    className="w-full flex items-center justify-center gap-2 bg-bamboo hover:bg-secundario text-white font-bold py-4 px-4 rounded-xl transition-all duration-300 cursor-pointer mt-2 text-xs uppercase tracking-widest shadow-md hover:shadow-xl"
                  >
                    <span>Ver contenido</span>
                    <ArrowRight className="w-4 h-4" />
                  </button> */}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && playlists.length === 0 && (
          <div className="text-center py-20 flex flex-col items-center justify-center gap-4 text-gray-400">
            <BookOpen className="w-12 h-12 text-gray-300 animate-pulse" />
            <p className="font-sans text-sm font-light">No se encontraron listas de reproducción disponibles en este momento.</p>
          </div>
        )}
      </div>

      {/* Dynamic Content Details Modal */}
      <AnimatePresence>
        {selectedPlaylist && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-negro/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="bg-[#FAF8F4] text-negro rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl relative border border-gray-200 max-h-[90vh] flex flex-col"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedPlaylist(null)}
                className="absolute top-4 right-4 z-20 bg-black/75 p-2 rounded-full text-white hover:text-dorado hover:bg-black transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Cover Banner */}
              <div className="h-56 relative bg-negro shrink-0">
                <div className="absolute inset-0 bg-gradient-to-t from-negro to-transparent z-10"></div>
                <img
                  src={selectedPlaylist.thumbnail}
                  alt={selectedPlaylist.title}
                  className="w-full h-full object-cover opacity-75"
                />
                <div className="absolute bottom-6 left-6 right-6 z-20 text-white">
                  <span className="font-mono text-[10px] tracking-widest text-dorado uppercase block mb-1 font-bold">LMS / Biblioteca Bamboo</span>
                  <h4 className="font-sans font-black text-2xl sm:text-4xl text-white tracking-tight">{selectedPlaylist.title}</h4>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="p-6 sm:p-8 overflow-y-auto flex-grow flex flex-col gap-6">
                <div>
                  <h5 className="font-mono text-xs text-secundario uppercase tracking-wider mb-2 font-bold">Descripción del Programa</h5>
                  <p className="text-gray-600 text-sm leading-relaxed font-light">
                    {selectedPlaylist.description || "Este programa contiene una secuencia detallada de clases diseñadas para desarrollar tu coordinación, musicalidad y confianza corporal paso a paso."}
                  </p>
                </div>

                {/* Video list inside playlist */}
                <div>
                  <h5 className="font-mono text-xs text-dorado uppercase tracking-wider mb-3 font-bold flex items-center gap-1.5">
                    <Film className="w-4 h-4" />
                    <span>Contenido del Programa ({selectedPlaylist.videos?.length || 0} Clases)</span>
                  </h5>
                  <div className="flex flex-col gap-3.5 max-h-[220px] overflow-y-auto pr-2">
                    {selectedPlaylist.videos && selectedPlaylist.videos.length > 0 ? (
                      selectedPlaylist.videos.map((video, idx) => (
                        <div 
                          key={video.id || idx}
                          className="flex items-center gap-4 bg-white p-3 rounded-xl border border-gray-100 hover:border-bamboo/20 transition-all"
                        >
                          <div className="w-20 aspect-video rounded bg-black overflow-hidden relative shrink-0 shadow-sm">
                            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                              <Play className="w-4 h-4 text-white fill-white" />
                            </div>
                          </div>
                          <div className="flex-grow min-w-0">
                            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block mb-0.5">Clase {idx + 1}</span>
                            <h6 className="text-xs font-bold text-negro truncate">{video.title}</h6>
                          </div>
                          <span className="text-[10px] font-mono text-gray-500 font-bold bg-calido px-2.5 py-1 rounded shrink-0">
                            {video.duration || "10 mins"}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-400 font-light italic">No hay clases listadas en esta lista de reproducción.</p>
                    )}
                  </div>
                </div>

                {/* Quick Info Boxes */}
                <div className="grid grid-cols-2 gap-4 font-sans border-t border-gray-100 pt-5 mt-auto">
                  <div className="bg-white p-4 rounded-2xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-mono block uppercase tracking-wider">Nivel Técnico</span>
                    <span className="text-sm font-extrabold text-negro block mt-1">{selectedPlaylist.level || "Nivel General"}</span>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-mono block uppercase tracking-wider">Tiempo de Práctica</span>
                    <span className="text-sm font-extrabold text-negro block mt-1">{selectedPlaylist.duration || "40 mins"}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 border-t border-gray-100 bg-[#FAF8F4] flex gap-4 shrink-0 justify-end">
                <button
                  onClick={() => {
                    const estilo = selectedPlaylist?.title || "";
                    window.open(
                      waLink(ACADEMY_WHATSAPP, `Hola, me gustaría ver la clase muestra de ${estilo}. ¿Me pasan el código?`),
                      "_blank",
                      "noopener"
                    );
                  }}
                  className="bg-bamboo hover:bg-secundario text-white font-bold py-3.5 px-6 rounded-xl text-center transition-colors shadow-lg cursor-pointer text-xs uppercase tracking-widest flex-grow"
                >
                  Pedir clase muestra
                </button>
                <button
                  onClick={() => setSelectedPlaylist(null)}
                  className="bg-white hover:bg-gray-100 text-negro font-bold py-3.5 px-6 rounded-xl border border-gray-200 text-center transition-colors cursor-pointer text-xs uppercase tracking-widest"
                >
                  Volver
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
