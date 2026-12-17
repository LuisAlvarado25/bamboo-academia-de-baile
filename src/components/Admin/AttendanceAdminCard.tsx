import React, { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";
import { CLASSES } from "../../config/academia";
import {
  attendanceDocId,
  classLabel,
  classesOnDate,
  dateKey,
  formatDate,
  fromDateKey,
  monthKey,
} from "../../lib/membership";

interface Props {
  uid: string;
  displayName: string;
}

interface Att {
  id: string;
  date: string;
  classId: string;
}

export default function AttendanceAdminCard({ uid, displayName }: Props) {
  const [items, setItems] = useState<Att[]>([]);
  const [loading, setLoading] = useState(true);
  const [day, setDay] = useState(dateKey());
  const [classId, setClassId] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const snap = await getDocs(query(collection(db, "attendance"), where("uid", "==", uid)));
      setItems(
        snap.docs
          .map((d) => ({ id: d.id, date: d.data().date, classId: d.data().classId }) as Att)
          .filter((a) => a.date)
          .sort((a, b) => b.date.localeCompare(a.date))
      );
    } catch (e) {
      console.error("Error cargando asistencia", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [uid]);

  const options = classesOnDate(fromDateKey(day)).length ? classesOnDate(fromDateKey(day)) : CLASSES;

  useEffect(() => {
    setClassId(options[0]?.id || "");
  }, [day]);

  const mark = async () => {
    if (!classId) return;
    if (items.some((a) => a.date === day && a.classId === classId)) {
      alert("Esa clase ya está registrada");
      return;
    }
    try {
      setBusy(true);
      await setDoc(doc(db, "attendance", attendanceDocId(uid, day, classId)), {
        uid,
        displayName,
        date: day,
        classId,
        method: "admin",
        createdAt: serverTimestamp(),
      });
      await load();
    } catch (e) {
      console.error(e);
      alert("No se pudo registrar");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (a: Att) => {
    if (!window.confirm(`¿Quitar ${classLabel(a.classId).split(" · ")[0]} del ${formatDate(fromDateKey(a.date))}?`)) return;
    try {
      await deleteDoc(doc(db, "attendance", a.id));
      setItems((prev) => prev.filter((x) => x.id !== a.id));
    } catch (e) {
      console.error(e);
      alert("No se pudo quitar");
    }
  };

  const monthCount = items.filter((a) => a.date.startsWith(monthKey())).length;

  return (
    <div className="bg-white rounded-3xl shadow-sm border p-6">
      <div className="flex flex-col lg:flex-row justify-between gap-4 lg:items-center mb-5">
        <div>
          <h2 className="text-xl font-bold">📅 Asistencia</h2>
          <p className="text-gray-500 text-sm mt-1">
            {loading ? "Cargando..." : `${monthCount} este mes · ${items.length} en total`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="date" value={day} max={dateKey()} onChange={(e) => setDay(e.target.value)} className="border rounded-xl p-2 text-sm" />
          <select value={classId} onChange={(e) => setClassId(e.target.value)} className="border rounded-xl p-2 text-sm">
            {options.map((c) => (
              <option key={c.id} value={c.id}>
                {classLabel(c.id)}
              </option>
            ))}
          </select>
          <button
            onClick={mark}
            disabled={busy}
            className="bg-bamboo hover:bg-secundario text-white px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            Marcar
          </button>
        </div>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.slice(0, 30).map((a) => (
            <button
              key={a.id}
              onClick={() => remove(a)}
              title="Clic para quitar"
              className="text-xs bg-gray-50 hover:bg-red-50 hover:text-red-700 border rounded-lg px-2.5 py-1 transition"
            >
              {formatDate(fromDateKey(a.date), { day: "numeric", month: "short" })} · {classLabel(a.classId).split(" · ")[0]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
