import React, { useEffect, useState } from "react";
import { collection, deleteDoc, doc, getDocs, updateDoc } from "firebase/firestore";
import { MessageCircle } from "lucide-react";

import { db } from "../../firebase/firebase";
import { formatDate, toDate, waLink } from "../../lib/membership";

type Status = "nuevo" | "contactado" | "inscrito";

interface Prospecto {
  id: string;
  name: string;
  phone: string;
  status: Status;
  createdAt?: any;
}

const STATUS: Record<Status, { label: string; cls: string }> = {
  nuevo: { label: "Nuevo", cls: "bg-blue-100 text-blue-700" },
  contactado: { label: "Contactado", cls: "bg-yellow-100 text-yellow-800" },
  inscrito: { label: "Se inscribió", cls: "bg-green-100 text-green-700" },
};

export default function Prospectos() {
  const [items, setItems] = useState<Prospecto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(collection(db, "prospectos"))
      .then((snap) =>
        setItems(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as any) }) as Prospecto)
            .sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0))
        )
      )
      .catch((e) => console.error("Error cargando prospectos", e))
      .finally(() => setLoading(false));
  }, []);

  const setStatus = async (p: Prospecto, status: Status) => {
    try {
      await updateDoc(doc(db, "prospectos", p.id), { status });
      setItems((prev) => prev.map((x) => (x.id === p.id ? { ...x, status } : x)));
    } catch (e) {
      console.error(e);
      alert("No se pudo actualizar");
    }
  };

  const remove = async (p: Prospecto) => {
    if (!window.confirm(`¿Borrar a ${p.name} de prospectos?`)) return;
    try {
      await deleteDoc(doc(db, "prospectos", p.id));
      setItems((prev) => prev.filter((x) => x.id !== p.id));
    } catch (e) {
      console.error(e);
      alert("No se pudo borrar");
    }
  };

  const nuevos = items.filter((p) => p.status === "nuevo").length;

  return (
    <div className="bg-white rounded-2xl shadow p-5 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">🙋 Prospectos</h2>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${nuevos ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-500"}`}>
          {nuevos ? `${nuevos} nuevo${nuevos === 1 ? "" : "s"}` : `${items.length} en total`}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-gray-500">Aquí aparece quien vea la clase muestra, con su nombre y WhatsApp.</p>
      ) : (
        <ul className="divide-y">
          {items.map((p) => (
            <li key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center gap-2 justify-between">
              <div className="min-w-0">
                <p className="font-semibold truncate">{p.name}</p>
                <p className="text-xs text-gray-500">
                  {p.phone} · vio la clase el {formatDate(p.createdAt, { day: "numeric", month: "short" })}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={p.status}
                  onChange={(e) => setStatus(p, e.target.value as Status)}
                  className={`text-xs font-bold rounded-full px-2.5 py-1.5 border-0 ${STATUS[p.status]?.cls || ""}`}
                >
                  {(Object.keys(STATUS) as Status[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS[s].label}
                    </option>
                  ))}
                </select>
                <a
                  href={waLink(p.phone, `Hola ${p.name.split(" ")[0]}, ¿qué te pareció la clase muestra de Bamboo? Si te late, te paso los horarios para empezar 💃`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => p.status === "nuevo" && setStatus(p, "contactado")}
                  className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center"
                  title="Escribirle por WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <button onClick={() => remove(p)} className="text-xs text-gray-400 hover:text-red-600">
                  Borrar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
