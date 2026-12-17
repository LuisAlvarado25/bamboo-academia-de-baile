import Hero from "../components/sections/Hero";
import BambooSection from "../components/sections/BambooSection";
import CoursesSection from "../components/sections/CoursesSection";
import ScheduleSection from "../components/sections/ScheduleSection";
import ContactSection from "../components/sections/ContactSection";
import { Link } from "react-router-dom";
import { BLOG_POSTS } from "../data/mockData";
import { Calendar, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

export default function Home() {
  // Get latest 2 blog posts to display on the Home page
  const previewPosts = BLOG_POSTS.slice(0, 2);

  return (
    <div id="home-page" className="flex flex-col">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Philosophy & About Us (Bamboo Section) */}
      <BambooSection />

      {/* 3. Premium Courses Section */}
      <CoursesSection />

      {/* 4. Schedules Section */}
      <ScheduleSection />

      {/* 5. Editorial Blog Section Slice */}
      <section id="blog-preview" className="bg-white text-negro py-14 sm:py-20 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <span className="font-mono text-xs tracking-[0.25em] uppercase text-dorado block mb-4 font-bold">
                Espacio Bamboo
              </span>
              <h2 className="font-sans font-black text-4xl sm:text-6xl tracking-tight leading-none text-negro">
            Blog
              </h2>
            </div>
            <Link
              to="/blog"
              className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-bamboo hover:text-dorado transition-colors group cursor-pointer border border-bamboo/20 px-5 py-2.5 rounded-full"
            >
              <span>Ir al Blog</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {BLOG_POSTS[0] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="group grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F4] rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300"
            >
              {/* Image Column */}
              <div className="lg:col-span-7 relative aspect-video lg:aspect-auto min-h-[320px] overflow-hidden bg-black">
                <img
                  src={BLOG_POSTS[0].thumbnail}
                  alt={BLOG_POSTS[0].title}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                />
                <span className="absolute top-6 left-6 z-10 bg-white text-negro text-[10px] font-mono uppercase tracking-widest px-3 py-1 rounded-md font-bold shadow-sm">
                  {BLOG_POSTS[0].category}
                </span>
              </div>

              {/* Text Column */}
              <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between gap-8 bg-white">
                <div className="flex flex-col gap-4">
                  <span className="text-[10px] text-gray-400 font-mono tracking-wider uppercase font-bold">{BLOG_POSTS[0].date} • {BLOG_POSTS[0].readTime}</span>
                  <h3 className="font-sans font-black text-2xl sm:text-3xl text-negro leading-tight group-hover:text-bamboo transition-colors">
                    {BLOG_POSTS[0].title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed font-light line-clamp-4">
                    {BLOG_POSTS[0].excerpt}
                  </p>
                </div>

                <Link
                  to="/blog"
                  className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-white bg-bamboo hover:bg-secundario py-4 px-6 rounded-xl transition-all group/link cursor-pointer w-full sm:w-fit text-center justify-center shadow-md hover:shadow-xl"
                >
                  <span>Leer Artículo Completo</span>
                  <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* 6. Contact Section */}
      <ContactSection />
    </div>
  );
}
