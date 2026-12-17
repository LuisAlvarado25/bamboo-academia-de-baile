import React, { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";
import { User } from "../../types/User";
import { CLASSES, DAY_NAMES, PLAN_WEEKLY_LIMIT } from "../../config/academia";
import {
  attendanceDocId,
  classLabel,
  classesOnDate,
  dateKey,
  fromDateKey,
  weekRange,
} from "../../lib/membership";

interface Props {
  users: User[];
}

interface Att {
  uid: string;
  date: string;
  classId: string;
}

/** Clase de ese día más cercana a la hora actual */
const defaultClassFor = (dayKey: string) => {
  const list = classesOnDate(fromDateKey(dayKey));
  if (!list.length) return CLASSES[0].id;
  if (dayKey !== dateKey()) return list[0].id;
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  let best = list[0];
  let bestDiff = Infinity;
  for (const c of list) {
    const [h, m] = c.time.split(":").map(Number);
    const diff = Math.abs(h * 60 + m + 30 - mins); // mitad de la clase
    if (diff < bestDiff) {
      best = c;
      bestDiff = diff;
    }
  }
  return best.id;
};

export default function RollCall({ users }: Props) {
  const [day, setDay] = useState(dateKey());
  const [classId, setClassId] = useState(defaultClassFor(dateKey()));
  const [week, setWeek] = useState<Att[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [extraUid, setExtraUid] = useState("");
  const [extras, setExtras] = useState<string[]>([]);

  const students = useMemo(
    () => users.filter((u) => u.role !== "admin").sort((a, b) => a.displayName.localeCompare(b.displayName)),
    [users]
  );

  const loadWeek = async (dayKey: string) => {
    setLoading(true);
    try {
      const { from, to } = weekRange(fromDateKey(dayKey));
      const snap = await getDocs(
        query(collection(db, "attendance"), where("date", ">=", from), where("date", "<=", to))
      );
      setWeek(snap.docs.map((d) => d.data() as Att));
    } catch (e) {
      console.error("Error cargando asistencia", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeek(day);
  }, [day]);

  const changeDay = (value: string) => {
    setDay(value);
    setClassId(defaultClassFor(value));
    setExtras([]);
  };

  const present = new Set(week.filter((a) => a.date === day && a.classId === classId).map((a) => a.uid));

  const roster = students.filter(
    (u) => (u.classes || []).includes(classId) || extras.includes(u.id) || present.has(u.id)
  );
  const others = students.filter((u) => !roster.some((r) => r.id === u.id));

  const weekCount = (uid: string) => week.filter((a) => a.uid === uid).length;
  const overLimit = (u: User) => {
    if (!u.plan) return null;
    const limit = PLAN_WEEKLY_LIMIT[u.plan.tier];
    const count = weekCount(u.id);
    return count > limit ? { count, limit } : null;
  };

  const toggle = async (u: User) => {
    const ref = doc(db, "attendance", attendanceDocId(u.id, day, classId));
    try {
      setBusy(true);
      if (present.has(u.id)) {
        await deleteDoc(ref);
        setWeek((prev) => prev.filter((a) => !(a.uid === u.id && a.date === day && a.classId === classId)));
      } else {
        await setDoc(ref, {
          uid: u.id,
          displayName: u.displayName,
          date: day,
          classId,
          method: "admin",
          createdAt: serverTimestamp(),
        });
        setWeek((prev) => [...prev, { uid: u.id, date: day, classId }]);
      }
    } catch (e) {
      console.error(e);
      alert("No se pudo guardar");
    } finally {
      setBusy(false);
    }
  };

  const allCame = async () => {
    const missing = roster.filter((u) => !present.has(u.id));
    if (!missing.length) return;
    try {
      setBusy(true);
      const batch = writeBatch(db);
      missing.forEach((u) =>
        batch.set(doc(db, "attendance", attendanceDocId(u.id, day, classId)), {
          uid: u.id,
          displayName: u.displayName,
          date: day,
          classId,
          method: "admin",
          createdAt: serverTimestamp(),
        })
      );
      await batch.commit();
      setWeek((prev) => [...prev, ...missing.map((u) => ({ uid: u.id, date: day, classId }))]);
    } catch (e) {
      console.error(e);
      alert("No se pudo guardar");
    } finally {
      setBusy(false);
    }
  };

  const dayClasses = classesOnDate(fromDateKey(day));
  const selectable = dayClasses.length ? dayClasses : CLASSES;
  const overThisWeek = students.map((u) => ({ u, o: overLimit(u) })).filter((x) => x.o);

  return (
    <div className="bg-white rounded-2xl shadow p-5 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold">📋 Pase de lista</h2>
        <input
          type="date"
          value={day}
          max={dateKey()}
          onChange={(e) => changeDay(e.target.value)}
          className="border rounded-xl p-2 text-sm"
        />
      </div>

      {!dayClasses.length && (
        <p className="text-xs text-gray-500 mb-2">
          {DAY_NAMES[fromDateKey(day).getDay()]} no tiene clases en el horario; elige la clase manualmente.
        </p>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        {selectable.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setClassId(c.id);
              setExtras([]);
            }}
            className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition ${
              classId === c.id ? "bg-bamboo text-white border-bamboo" : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {dayClasses.length ? `${c.name} · ${c.time}` : classLabel(c.id)}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : (
        <>
          {roster.length === 0 ? (
            <p className="text-sm text-gray-500 mb-3">
              No hay alumnos asignados a esta clase. Asígnales sus clases en "Administrar alumno" o agrégalos abajo.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 mb-4">
              {roster.map((u) => {
                const on = present.has(u.id);
                const o = overLimit(u);
                return (
                  <button
                    key={u.id}
                    disabled={busy}
                    onClick={() => toggle(u)}
                    className={`px-3 py-2 rounded-xl text-sm font-semibold border transition disabled:opacity-60 ${
                      on ? "bg-green-600 text-white border-green-600" : "bg-gray-50 text-gray-500 border-gray-200"
                    }`}
                  >
                    {on ? "✓ " : ""}
                    {u.displayName}
                    {o && <span className="ml-1.5 text-[10px] bg-red-100 text-red-700 rounded px-1.5 py-0.5">{o.count}/{o.limit}</span>}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between border-t pt-3">
            <div className="flex gap-2">
              <select
                value={extraUid}
                onChange={(e) => setExtraUid(e.target.value)}
                className="border rounded-xl p-2 text-sm max-w-[200px]"
              >
                <option value="">+ Otro alumno…</option>
                {others.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName}
                  </option>
                ))}
              </select>
              <button
                disabled={!extraUid}
                onClick={() => {
                  setExtras((p) => [...p, extraUid]);
                  setExtraUid("");
                }}
                className="text-sm px-3 rounded-xl border disabled:opacity-40"
              >
                Agregar
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">
                {present.size}/{roster.length} vinieron
              </span>
              <button
                disabled={busy || roster.every((u) => present.has(u.id))}
                onClick={allCame}
                className="bg-bamboo hover:bg-secundario text-white px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40"
              >
                Todos vinieron
              </button>
            </div>
          </div>

          {overThisWeek.length > 0 && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-800">
              <p className="font-semibold mb-1">Se pasaron de su plan esta semana:</p>
              {overThisWeek.map(({ u, o }) => (
                <p key={u.id}>
                  {u.displayName}: {o!.count} clases (su plan cubre {o!.limit})
                </p>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
