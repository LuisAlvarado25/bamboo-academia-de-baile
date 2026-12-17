import PracticaEnCasaSection from "../components/sections/PracticaEnCasaSection";

export default function PracticaEnCasa() {
  return (
    <div
      id="practica-page"
      className="flex flex-col bg-[#121212] min-h-screen"
    >

      {/* HEADER COMPACTO */}
      <section
        className="
        bg-black
        text-white
        pt-24
        pb-8
        px-6
        border-b
        border-gray-900
        relative
        overflow-hidden
        "
      >

        {/* Luces ambientales */}
        <div
          className="
          absolute
          -top-20
          right-10
          w-72
          h-72
          bg-[#07482D]/20
          rounded-full
          blur-3xl
          "
        />


        <div
          className="
          max-w-7xl
          mx-auto
          relative
          "
        >


          <span
            className="
            font-mono
            text-[10px]
            tracking-[0.3em]
            uppercase
            text-dorado
            "
          >
            Bamboo Online
          </span>



          <h1
            className="
            mt-2
            font-bold
            text-3xl
            md:text-4xl
            text-calido
            "
          >
            Práctica en Casa
          </h1>



          <p
            className="
            text-gray-400
            text-sm
            max-w-2xl
            mt-3
            leading-relaxed
            "
          >
            Accede a tus clases, repasa pasos,
            combinaciones y material exclusivo
            desde cualquier lugar.
          </p>


        </div>


      </section>



      {/* PORTAL ALUMNOS */}
      <main
        className="
        flex-1
        py-6
        md:py-8
        "
      >

        <PracticaEnCasaSection />

      </main>


    </div>
  );
}