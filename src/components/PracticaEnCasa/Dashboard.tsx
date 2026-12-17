import React, { useState, useEffect } from "react";
import { PLAYLISTS, Playlist } from "../../data/playlists";
import { BookOpen, Clock, Play, Sparkles, Video as VideoIcon } from "lucide-react";

interface DashboardProps {
  playlists: Playlist[];
  onSelectPlaylist: (playlist: Playlist) => void;
  status?: "loading" | "ok" | "error";
  onRetry?: () => void;
}

export default function Dashboard({ playlists, onSelectPlaylist, status = "ok", onRetry }: DashboardProps) {

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-mono tracking-widest text-dorado uppercase">Videoteca Online</span>
        <h2 className="font-sans font-bold text-2xl text-calido leading-tight">Elige tu curso para entrenar</h2>
        <p className="text-gray-400 text-xs sm:text-sm font-light max-w-2xl">
          Selecciona una de las listas de reproducción a continuación para cargar los videos instructivos de YouTube, marcar tus avances y perfeccionar tus técnicas de salsa, bachata y cumbia.
        </p>
      </div>

      {status === "loading" && (
        <div className="bg-[#181818] border border-gray-800 rounded-2xl p-8 text-center text-gray-400 text-sm">
          Cargando tus cursos...
        </div>
      )}

      {status === "error" && (
        <div className="bg-[#181818] border border-gray-800 rounded-2xl p-8 text-center space-y-3">
          <p className="text-gray-300 text-sm">No se pudieron cargar tus cursos. Revisa tu conexión.</p>
          {onRetry && (
            <button onClick={onRetry} className="bg-bamboo hover:bg-bamboo-light text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
              Reintentar
            </button>
          )}
        </div>
      )}

      {status === "ok" && playlists.length === 0 && (
        <div className="bg-[#181818] border border-gray-800 rounded-2xl p-8 text-center text-gray-400 text-sm">
          Aún no tienes cursos online asignados. Pídeselos al profe.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {playlists.map((playlist) => (
          <div
            key={playlist.id}
            onClick={() => onSelectPlaylist(playlist)}
            className="group relative bg-[#181818] border border-gray-800 rounded-2xl overflow-hidden hover:border-bamboo/50 hover:shadow-xl hover:shadow-bamboo/5 transition-all duration-300 flex flex-col cursor-pointer"
          >
            {/* Thumbnail Box */}
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              <img
                src={playlist.thumbnail}
                alt={playlist.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/30"></div>
              
              {/* Play Badge */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-12 h-12 bg-bamboo/90 text-white rounded-full flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                  <Play className="w-5 h-5 fill-current text-white ml-0.5" />
                </div>
              </div>

              {/* Tag Genre */}
              <span className="absolute top-3 left-3 bg-[#07482D] text-white border border-bamboo/20 text-[9px] font-mono font-bold tracking-widest px-2.5 py-1 rounded-md uppercase">
                {playlist.title}
              </span>
            </div>

            {/* Copy Content */}
            <div className="p-5 flex-grow flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <h3 className="font-sans font-bold text-lg text-calido group-hover:text-dorado transition-colors leading-tight">
                  {playlist.title}
                </h3>
                <p className="text-gray-400 text-xs font-light line-clamp-2 leading-relaxed">
                  {playlist.description}
                </p>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 border-t border-gray-900 pt-4">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-bamboo" />
                  <span>{playlist.duration}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-dorado" />
                  <span>{playlist.lessonsCount || playlist.lessons?.length || 0} Lecciones</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
