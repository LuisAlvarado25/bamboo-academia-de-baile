import React from "react";
import logoImg from "../../assets/images/bamboo_logo_circular_1784069889385.jpg";

interface LogoProps {
  className?: string;
  isDarkBackground?: boolean;
}

export default function Logo({ className = "w-11 h-11", isDarkBackground = true }: LogoProps) {
  return (
    <div className="flex items-center gap-3 group select-none">
      <div 
        className={`relative rounded-full p-[2px] transition-all duration-500 ease-out group-hover:scale-105 group-hover:rotate-6 bg-gradient-to-tr from-[#C8A96A] via-[#E2D5BA] to-[#C8A96A] border border-[#C8A96A]/60 shadow-[0_0_15px_rgba(200,169,106,0.2)]`}
      >
        <img
          src={logoImg}
          alt="Bamboo Salsa & Bachata"
          referrerPolicy="no-referrer"
          className={`${className} rounded-full object-cover`}
        />
      </div>
      <div className="flex flex-col">
        <span className={`font-sans font-black text-lg sm:text-xl tracking-[0.05em] uppercase group-hover:text-dorado transition-colors duration-300 leading-tight ${
          isDarkBackground ? "text-white" : "text-[#181818]"
        }`}>
          Bamboo
        </span>
        <span className="text-[9px] font-mono tracking-[0.18em] uppercase text-dorado font-bold leading-none -mt-0.5">
         Academia de Baile
        </span>
      </div>
    </div>
  );
}
