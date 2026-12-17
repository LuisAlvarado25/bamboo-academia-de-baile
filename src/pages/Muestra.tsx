import React, { useEffect, useState } from "react";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { Lock, MessageCircle, PlayCircle } from "lucide-react";

import { db } from "../firebase/firebase";
import { ACADEMY_WHATSAPP, MUESTRA_ESTILOS } from "../config/academia";
import { normalizeCode, waLink } from "../lib/membership";
import { withRetry } from "../lib/retry";

type Videos = Record<string, string>;

const STORAGE_KEY = "bamboo_muestra";

const readSaved = (): { code: string; name: string } | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const save = (data: { code: string; name: string }) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* sin almacenamiento: solo no recuerda la próxima vez */
  }
};

/** Busca la clase muestra con ese código; null si el código no existe */
const fetchMuestra = async (code: string): Promise<Videos | null> => {
  const snap = await withRetry(() => getDoc(doc(db, "muestra", code)));
  return snap.exists() ? ((snap.data().videos || {}) as Videos) : null;
};

export default function Muestra() {
  const [step, setStep] = useState<"checking" | "form" | "videos">("checking");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [videos, setVideos] = useState<Videos>({});

  // Si ya entró antes con un código que sigue vigente, pasa directo
  useEffect(() => {
    const saved = readSaved();
    if (!saved) {
      setStep("form");
      return;
    }
    fetchMuestra(saved.code)
      .then((v) => {
        if (v) {
          setName(saved.name);
          setVideos(v);
          setStep("videos");
        } else {
          setStep("form");
        }
      })
      .catch(() => setStep("form"));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanName = name.trim();
    const digits = phone.replace(/\D/g, "");
    const cleanCode = normalizeCode(code);
    if (!cleanName) return setError("Escribe tu nombre");
    if (digits.length < 10) return setError("Escribe tu WhatsApp a 10 dígitos");
    if (!cleanCode) return setError("Escribe el código que te mandamos");

    try {
      setSending(true);
      const v = await fetchMuestra(cleanCode);
      if (!v) {
        setError("Ese código no es válido. Pídenos el código por WhatsApp.");
        return;
      }
      await addDoc(collection(db, "prospectos"), {
        name: cleanName.slice(0, 80),
        phone: digits.slice(-10),
        code: cleanCode,
        status: "nuevo",
        createdAt: serverTimestamp(),
      });
      save({ code: cleanCode, name: cleanName });
      setVideos(v);
      setStep("videos");
    } catch (err) {
      console.error(err);
      setError("No pudimos abrir la clase. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#121212] min-h-screen text-calido">
      <section className="bg-black pt-24 pb-8 px-6 border-b border-gray-900">
        <div className="max-w-5xl mx-auto">
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-dorado">Bamboo Academia de Baile</span>
          <h1 className="mt-2 font-bold text-3xl md:text-4xl">Clase muestra</h1>
          <p className="text-gray-400 text-sm max-w-2xl mt-3 leading-relaxed">
            Un resumen de cómo son nuestras clases de Salsa, Bachata y Cumbia, para que veas cómo enseñamos antes de inscribirte.
          </p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {step === "checking" && <p className="text-gray-500 text-sm">Cargando...</p>}

        {step === "form" && (
          <form onSubmit={submit} className="max-w-md mx-auto bg-[#181818] border border-gray-800 rounded-3xl p-7 space-y-4">
            <div className="flex items-center gap-2 text-dorado">
              <Lock className="w-4 h-4" />
              <span className="text-xs font-mono uppercase tracking-widest">Acceso con código</span>
            </div>
            <label className="block text-sm">
              <span className="text-gray-400">Tu nombre</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full bg-black/40 border border-gray-800 rounded-xl p-3 text-white" />
            </label>
            <label className="block text-sm">
              <span className="text-gray-400">Tu WhatsApp</span>
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10 dígitos"
                className="mt-1 w-full bg-black/40 border border-gray-800 rounded-xl p-3 text-white placeholder:text-gray-600"
              />
            </label>
            <label className="block text-sm">
              <span className="text-gray-400">Código</span>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoCapitalize="characters"
                className="mt-1 w-full bg-black/40 border border-gray-800 rounded-xl p-3 text-white uppercase tracking-widest"
              />
            </label>
            {error && <p className="text-sm text-red-300">{error}</p>}
            <button
              type="submit"
              disabled={sending}
              className="w-full bg-bamboo hover:bg-bamboo-light text-white font-semibold py-3 rounded-xl transition disabled:opacity-50"
            >
              {sending ? "Abriendo..." : "Ver clase muestra"}
            </button>
            <a
              href={waLink(ACADEMY_WHATSAPP, "Hola, me gustaría ver la clase muestra. ¿Me pasan el código?")}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-xs text-gray-500 hover:text-gray-300 underline"
            >
              ¿No tienes código? Pídelo por WhatsApp
            </a>
          </form>
        )}

        {step === "videos" && (
          <div className="space-y-10">
            {name && <p className="text-gray-300">¡Hola {name.split(" ")[0]}! Dale play y disfruta 💃🕺</p>}
            {MUESTRA_ESTILOS.map(({ key, label }) => {
              const id = videos[key];
              return (
                <section key={key} className="space-y-4">
                  <h2 className="text-2xl font-bold">{label}</h2>
                  {id ? (
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-gray-800">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
                        title={`Clase muestra de ${label}`}
                        className="w-full h-full"
                        loading="lazy"
                        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="aspect-video w-full rounded-2xl bg-[#181818] border border-gray-800 flex flex-col items-center justify-center gap-2 text-gray-500">
                      <PlayCircle className="w-10 h-10" />
                      <p className="text-sm">Muy pronto</p>
                    </div>
                  )}
                  <a
                    href={waLink(ACADEMY_WHATSAPP, `Hola${name ? `, soy ${name}` : ""}. Vi la clase muestra de ${label} y quiero inscribirme.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#25D366] hover:brightness-95 text-white font-semibold px-5 py-3 rounded-xl"
                  >
                    <MessageCircle className="w-5 h-5" /> Quiero inscribirme a {label}
                  </a>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
