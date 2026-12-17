import React, { useState, useEffect } from "react";
import { PLAYLISTS, Playlist } from "../../data/playlists";
import { ChevronRight, LogOut, Shield, ListMusic } from "lucide-react";

interface SidebarProps {
  playlists: Playlist[];
  activePlaylist: Playlist | null;
  onSelectPlaylist: (playlist: Playlist | null) => void;
  onLogout: () => void;
}

export default function Sidebar({ playlists, activePlaylist, onSelectPlaylist, onLogout }: SidebarProps) {

  return (
    <div className="bg-[#181818] border border-gray-800 rounded-3xl p-6 flex flex-col gap-6 h-full min-h-[500px]">
      <div className="flex flex-col gap-1 border-b border-gray-900 pb-4">
        <span className="text-[10px] font-mono tracking-widest text-dorado uppercase flex items-center gap-1">
          <ListMusic className="w-3.5 h-3.5" />
          <span>Tus Clases</span>
        </span>
        <h3 className="font-sans font-bold text-lg text-calido">Ritmos Disponibles</h3>
      </div>

      <div className="flex flex-col gap-2.5">
        {/* General Overview Button */}
        <button
          onClick={() => onSelectPlaylist(null)}
          className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all cursor-pointer text-xs font-bold font-sans ${
            activePlaylist === null
              ? "bg-bamboo/20 border-bamboo text-white shadow-lg shadow-bamboo/5"
              : "bg-black/20 border-gray-900 text-gray-400 hover:bg-black/40 hover:text-white"
          }`}
        >
          <span>🏠 Volver a Cursos</span>
          <ChevronRight className={`w-4 h-4 transition-transform ${activePlaylist === null ? "translate-x-1 text-dorado" : "text-gray-600"}`} />
        </button>

        <div className="h-[1px] bg-gray-900 my-1"></div>

        {playlists.map((playlist) => {
          const isActive = activePlaylist?.id === playlist.id;
          return (
            <button
              key={playlist.id}
              onClick={() => onSelectPlaylist(playlist)}
              className={`w-full flex items-center gap-3.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isActive
                  ? "bg-bamboo/20 border-bamboo text-white shadow-lg shadow-bamboo/5"
                  : "bg-black/20 border-gray-900 text-gray-400 hover:bg-black/40 hover:text-white"
              }`}
            >
              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 relative bg-negro border border-gray-800">
                <img src={playlist.thumbnail} alt={playlist.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20"></div>
              </div>
              <div className="flex-grow min-w-0">
                <p className="font-sans font-bold text-xs truncate leading-snug">{playlist.title}</p>
                <span className="text-[9px] font-mono uppercase text-dorado tracking-wider mt-1 block">
                  {playlist.lessonsCount || playlist.lessons?.length || 0} clases
                </span>
              </div>
              <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${isActive ? "translate-x-1 text-dorado" : "text-gray-600"}`} />
            </button>
          );
        })}
      </div>

      {/* Suggestion Box */}
      <div className="bg-black/25 rounded-2xl border border-gray-900 p-4 mt-auto">
        <div className="flex items-center gap-2 mb-2 text-dorado">
          <Shield className="w-4 h-4 shrink-0" />
          <span className="text-[10px] font-bold uppercase tracking-wider font-sans">Sugerencia</span>
        </div>
        <p className="text-[11px] text-gray-400 leading-relaxed font-light">
          Practica al menos 15 minutos diarios frente al espejo para fijar el paso y disfrutar del ritmo.
        </p>
      </div>

      {/* Logout button */}
      <button
        onClick={onLogout}
        className="w-full flex items-center justify-center gap-2 bg-transparent hover:bg-red-500/10 text-gray-400 hover:text-red-400 font-mono text-xs tracking-wider border border-gray-850 hover:border-red-500/20 py-3 px-4 rounded-xl transition-all cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Cerrar Sesión</span>
      </button>
    </div>
  );
}
