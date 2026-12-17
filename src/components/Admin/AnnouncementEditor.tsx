import React, { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "../../firebase/firebase";

export default function AnnouncementEditor() {
  const [text, setText] = useState("");
  const [active, setActive] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDoc(doc(db, "config", "aviso"))
      .then((s) => {
        if (s.exists()) {
          setText(s.data().text || "");
          setActive(!!s.data().active);
        }
      })
      .catch((e) => console.error("Error cargando aviso", e));
  }, []);

  const save = async (nextActive: boolean) => {
    if (nextActive && !text.trim()) {
      alert("Escribe el aviso");
      return;
    }
    try {
      setSaving(true);
      await setDoc(doc(db, "config", "aviso"), {
        text: text.trim(),
        active: nextActive,
        updatedAt: serverTimestamp(),
      });
      setActive(nextActive);
    } catch (e) {
      console.error(e);
      alert("No se pudo guardar el aviso");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-5 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">📣 Aviso para alumnos</h2>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold ${
            active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
          }`}
        >
          {active ? "Publicado" : "Sin aviso"}
        </span>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={400}
        placeholder="Ej. El jueves no hay clase por el puente. Nos vemos el viernes 💃"
        className="w-full border rounded-xl p-3 text-sm"
      />
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => save(true)}
          disabled={saving}
          className="bg-bamboo hover:bg-secundario text-white px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
        >
          {active ? "Actualizar" : "Publicar"}
        </button>
        {active && (
          <button
            onClick={() => save(false)}
            disabled={saving}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            Quitar aviso
          </button>
        )}
      </div>
    </div>
  );
}
