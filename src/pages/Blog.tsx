import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, Clock, ArrowLeft, ArrowRight, Share2, Heart } from "lucide-react";
import { BLOG_POSTS } from "../data/mockData";

export default function Blog() {
  const [showFullArticle, setShowFullArticle] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Restore state on mount
  useEffect(() => {
    const storedLike = localStorage.getItem("bamboo_liked_featured_blog");
    if (storedLike === "true") {
      setIsLiked(true);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const post = BLOG_POSTS[0];

  const handleToggleLike = () => {
    const nextState = !isLiked;
    setIsLiked(nextState);
    localStorage.setItem("bamboo_liked_featured_blog", String(nextState));
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => {
        setCopiedNotification(true);
        setTimeout(() => setCopiedNotification(false), 3000);
      })
      .catch(() => {
        alert("Enlace copiado al portapapeles.");
      });
  };

  if (!post) {
    return (
      <div className="pt-32 text-center min-h-screen bg-[#FAF8F4] text-negro font-sans">
        <p className="font-light">Cargando artículo...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="pt-28 min-h-screen bg-[#FAF8F4] pb-24"
      id="blog-page-root"
    >
      <AnimatePresence mode="wait">
        {!showFullArticle ? (
          /* MAGAZINE TEASER PREVIEW */
          <motion.div
            key="teaser"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto px-6 pt-10"
          >
            {/* Header */}
            <div className="text-center mb-12">
              <span className="text-xs font-mono font-bold tracking-[0.3em] text-dorado uppercase mb-4 block">
                Revista Digital Bamboo
              </span>
              <h1 className="text-4xl sm:text-6xl font-sans font-black tracking-tight text-negro leading-[1.1] mb-6">
                Espacio de Reflexión
              </h1>
              <div className="h-1 w-16 bg-bamboo mx-auto"></div>
            </div>

            {/* Big Feature Banner */}
            <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500">
              {/* Image Cover */}
              <div className="relative aspect-[16/9] w-full bg-negro">
                <img
                  src={post.coverImage || post.thumbnail}
                  alt={post.title}
                  className="w-full h-full object-cover filter brightness-95"
                />
                <span className="absolute top-6 left-6 z-10 bg-white text-negro text-[10px] font-mono uppercase tracking-widest px-4 py-1.5 rounded-md font-bold shadow-sm">
                  {post.category}
                </span>
              </div>

              {/* Content Space */}
              <div className="p-8 sm:p-12 flex flex-col gap-6">
                <div className="flex items-center gap-4 text-xs font-mono text-gray-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-dorado" />
                    {post.date}
                  </span>
                  <span className="h-3 w-[1px] bg-gray-200" />
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-secundario" />
                    {post.readTime}
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-sans font-black text-negro leading-tight">
                  {post.title}
                </h2>

                <p className="text-gray-600 text-base sm:text-lg font-light leading-relaxed">
                  {post.excerpt}
                </p>

                <p className="text-gray-500 text-sm font-light leading-relaxed border-l-2 border-dorado pl-4 py-1 bg-calido/30">
                  En este artículo exploramos cómo el baile actúa como catalizador psicológico, físico y social para vencer bloqueos emocionales, salir de la rutina y expandir tu potencial personal.
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-gray-100 mt-4">
                  <span className="text-xs text-gray-400 font-mono font-medium">Escrito por la Dirección de Bamboo</span>
                  <button
                    onClick={() => {
                      setShowFullArticle(true);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="flex items-center justify-center gap-2 bg-bamboo hover:bg-secundario text-white font-bold py-4 px-8 rounded-xl transition-all cursor-pointer text-xs uppercase tracking-widest shadow-md hover:shadow-xl w-full sm:w-auto"
                  >
                    <span>Leer Artículo Completo</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* FULL ARTICLE READER VIEW */
          <motion.div
            key="full-reader"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto px-6 pt-6"
          >
            {/* Back to Blog Teaser */}
            <button
              onClick={() => {
                setShowFullArticle(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-2.5 text-xs font-mono font-bold text-bamboo hover:text-dorado transition-colors mb-8 cursor-pointer uppercase tracking-widest"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Volver a la revista</span>
            </button>

            {/* Complete Article Canvas */}
            <article className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-xl">
              {/* Cover Banner */}
              <div className="relative aspect-[16/10] w-full bg-negro">
                <img
                  src={post.coverImage || post.thumbnail}
                  alt={post.title}
                  className="w-full h-full object-cover filter brightness-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute bottom-6 left-6 z-10 bg-white text-negro text-[10px] font-mono uppercase tracking-widest px-4 py-1.5 rounded-md font-bold shadow-md">
                  {post.category}
                </span>
              </div>

              {/* Text Frame */}
              <div className="p-6 sm:p-12">
                {/* Meta details */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-gray-400 mb-8 border-b border-gray-100 pb-6">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-dorado" />
                    {post.date}
                  </span>
                  <span className="h-3 w-[1px] bg-gray-200" />
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-secundario" />
                    {post.readTime}
                  </span>
                  <span className="h-3 w-[1px] bg-gray-200" />
                  <span className="text-bamboo font-bold uppercase tracking-wider">
                    {post.author}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-sans font-black text-negro tracking-tight leading-[1.1] mb-10">
                  {post.title}
                </h1>

                {/* Body Content with premium typography spacing */}
                <div className="prose max-w-none text-gray-600 text-base sm:text-lg font-light leading-relaxed space-y-8 font-sans">
                  {post.content.split("\n\n").map((paragraph, index) => {
                    // Render subheaders
                    if (paragraph.startsWith("###")) {
                      return (
                        <h3 
                          key={index} 
                          className="text-xl sm:text-2xl font-sans font-black text-negro pt-8 pb-1 block border-l-4 border-bamboo pl-4 mt-6"
                        >
                          {paragraph.replace("###", "").trim()}
                        </h3>
                      );
                    }

                    // Render list points
                    if (paragraph.startsWith("-") || paragraph.match(/^\d+\./)) {
                      const items = paragraph.split("\n");
                      return (
                        <ul key={index} className="list-disc pl-6 space-y-3.5 my-6">
                          {items.map((item, itemIdx) => {
                            const cleanItem = item.replace(/^\d+\.\s*/, "").replace(/^-\s*/, "").trim();
                            const parts = cleanItem.split("**");
                            return (
                              <li key={itemIdx} className="text-sm sm:text-base text-gray-600 font-light leading-relaxed">
                                {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="font-extrabold text-negro">{part}</strong> : part)}
                              </li>
                            );
                          })}
                        </ul>
                      );
                    }

                    return (
                      <p key={index} className="leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  })}
                </div>

                {/* Article Footer Controls */}
                <div className="mt-14 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-full bg-bamboo text-white flex items-center justify-center font-bold text-sm border border-dorado/20 shadow-sm">
                      B
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-gray-400 font-bold uppercase block tracking-wider">Escrito por</span>
                      <h4 className="font-sans text-sm font-extrabold text-negro leading-none mt-1">
                        {post.author}
                      </h4>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    <button
                      onClick={handleToggleLike}
                      className={`px-4.5 py-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-all uppercase tracking-wider ${
                        isLiked
                          ? "bg-red-50 border-red-200 text-red-500 shadow-sm"
                          : "border-gray-200 text-bamboo hover:bg-gray-50"
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? "fill-current text-red-500" : ""}`} />
                      <span>{isLiked ? "Te gusta" : "Me gusta"}</span>
                    </button>

                    <button
                      onClick={handleShare}
                      className="p-2.5 rounded-xl border border-gray-200 text-gray-400 hover:text-bamboo hover:bg-gray-50 transition-all cursor-pointer"
                      aria-label="Compartir"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>

            {/* Back Navigation Footer */}
            <div className="flex justify-center mt-12 mb-6">
              <button
                onClick={() => {
                  setShowFullArticle(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="bg-white border border-gray-200 hover:border-bamboo text-negro hover:text-bamboo font-bold py-3 px-8 rounded-xl transition-all cursor-pointer text-xs uppercase tracking-widest flex items-center gap-2 shadow-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Volver a la revista</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Toast */}
      <AnimatePresence>
        {copiedNotification && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="fixed bottom-6 right-6 z-50 bg-bamboo text-white px-5 py-3 rounded-xl border border-dorado/30 shadow-2xl text-xs font-mono font-bold uppercase tracking-wider"
          >
            ¡Enlace copiado al portapapeles!
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
