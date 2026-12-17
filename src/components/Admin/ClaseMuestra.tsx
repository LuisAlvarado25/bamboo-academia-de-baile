import React, { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";

import { db } from "../../firebase/firebase";
import { MUESTRA_DEFAULT_CODE, MUESTRA_ESTILOS } from "../../config/academia";
import { normalizeCode, youtubeId } from "../../lib/membership";

/**
 * Código y videos de la clase muestra.
 * - config/muestra     -> código actual y videos (para este editor)
 * - muestra/{CÓDIGO}   -> lo que lee la página /muestra (solo quien sabe el código)
 */
export default function ClaseMuestra() {
  const [code, setCode] = useState(MUESTRA_DEFAULT_CODE);
  const [savedCode, setSavedCode] = useState<string | null>(null);
  const [links, setLinks] = useState<Record<string, string>>({ salsa: "", bachata: "", cumbia: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDoc(doc(db, "config", "muestra"))
      .then((s) => {
        if (s.exists()) {
          const d = s.data();
          setCode(d.code || MUESTRA_DEFAULT_CODE);
          setSavedCode(d.code || null);
          const v = d.videos || {};
          setLinks({
            salsa: v.salsa ? `https://youtu.be/${v.salsa}` : "",
            bachata: v.bachata ? `https://youtu.be/${v.bachata}` : "",
            cumbia: v.cumbia ? `https://youtu.be/${v.cumbia}` : "",
          });
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    const newCode = normalizeCode(code);
    if (newCode.length < 4) return alert("El código debe tener al menos 4 caracteres");
    const videos: Record<string, string> = {};
    for (const { key, label } of MUESTRA_ESTILOS) {
      const raw = links[key].trim();
      const id = youtubeId(raw);
      if (raw && !id) return alert(`El link de ${label} no parece de YouTube`);
      videos[key] = id;
    }
    try {
      setSaving(true);
      const batch = writeBatch(db);
      batch.set(doc(db, "muestra", newCode), { videos, updatedAt: serverTimestamp() });
      if (savedCode && savedCode !== newCode) batch.delete(doc(db, "muestra", savedCode));
      batch.set(doc(db, "config", "muestra"), { code: newCode, videos, updatedAt: serverTimestamp() });
      await batch.commit();
      setCode(newCode);
      setSavedCode(newCode);
      alert(savedCode && savedCode !== newCode ? `Listo. El código anterior (${savedCode}) ya no funciona.` : "Clase muestra guardada");
    } catch (e) {
      console.error(e);
      alert("No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-5 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">🎬 Clase muestra</h2>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${savedCode ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-800"}`}>
          {loading ? "…" : savedCode ? "Activa" : "Sin guardar"}
        </span>
      </div>

      {!loading && !savedCode && (
        <p className="text-sm bg-yellow-50 text-yellow-900 rounded-xl p-3 mb-4">
          Dale <strong>Guardar</strong> una vez para activar el código, aunque todavía no tengas los videos.
        </p>
      )}

      <label className="text-sm text-gray-500 block">
        Código
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full border rounded-xl p-3 mt-1 text-gray-900 uppercase tracking-widest font-semibold"
        />
      </label>
      <p className="text-xs text-gray-400 mt-1 mb-4">Si lo cambias, el anterior deja de funcionar.</p>

      {MUESTRA_ESTILOS.map(({ key, label }) => (
        <label key={key} className="text-sm text-gray-500 block mb-3">
          Video de {label} (link de YouTube)
          <input
            value={links[key]}
            onChange={(e) => setLinks((p) => ({ ...p, [key]: e.target.value }))}
            placeholder="https://youtu.be/..."
            className="w-full border rounded-xl p-3 mt-1 text-gray-900"
          />
        </label>
      ))}

      <button
        onClick={save}
        disabled={saving || loading}
        className="w-full bg-bamboo hover:bg-secundario text-white py-3 rounded-xl font-semibold disabled:opacity-50"
      >
        {saving ? "Guardando..." : "Guardar"}
      </button>
      <p className="text-xs text-gray-500 mt-3">
        Página para mandar: <strong>academiabamboo.com/muestra</strong>
      </p>
    </div>
  );
}
