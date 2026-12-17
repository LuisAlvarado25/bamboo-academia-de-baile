import React, { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";
import { CLASSES, DROP_IN_PRICES, PlanType } from "../../config/academia";
import { classLabel, classesOnDate, dateKey, formatDate, fromDateKey, monthKey } from "../../lib/membership";

interface Payment {
  id: string;
  type: "mensualidad" | "suelta";
  amount: number;
  method: string;
  paidDate: string;
  displayName?: string;
  name?: string;
  classId?: string;
}

// Clase suelta solo nivel 1 en adelante
const DROP_IN_CLASSES = CLASSES.filter((c) => c.level !== "0");

export default function MonthSummary() {
  const [month, setMonth] = useState(monthKey());
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  // Formulario clase suelta
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [day, setDay] = useState(dateKey());
  const [classId, setClassId] = useState(DROP_IN_CLASSES[0].id);
  const [type, setType] = useState<PlanType>("individual");
  const [amount, setAmount] = useState(DROP_IN_PRICES.individual);
  const [method, setMethod] = useState<"efectivo" | "transferencia">("efectivo");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    getDocs(query(collection(db, "payments"), where("status", "==", "approved")))
      .then((snap) =>
        setItems(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as any) }) as Payment)
            .filter((p) => (p.paidDate || "").startsWith(month))
        )
      )
      .catch((e) => console.error("Error cargando resumen", e))
      .finally(() => setLoading(false));
  }, [month, reload]);

  // Al cambiar el día, sugerir la clase suelta de ese día
  useEffect(() => {
    const today = classesOnDate(fromDateKey(day)).filter((c) => c.level !== "0");
    if (today.length) setClassId(today[0].id);
  }, [day]);

  const monthly = items.filter((p) => p.type === "mensualidad");
  const dropIns = items
    .filter((p) => p.type === "suelta")
    .sort((a, b) => b.paidDate.localeCompare(a.paidDate));
  const sum = (arr: Payment[]) => arr.reduce((t, p) => t + (Number(p.amount) || 0), 0);

  const saveDropIn = async () => {
    if (!name.trim()) {
      alert("Escribe el nombre");
      return;
    }
    try {
      setSaving(true);
      await addDoc(collection(db, "payments"), {
        type: "suelta",
        name: name.trim(),
        displayName: name.trim(),
        classId,
        planType: type,
        amount: Number(amount),
        method,
        paidDate: day,
        status: "approved",
        source: "admin",
        createdAt: serverTimestamp(),
      });
      setName("");
      setOpen(false);
      if (day.startsWith(month)) setReload((n) => n + 1);
    } catch (e) {
      console.error(e);
      alert("No se pudo registrar");
    } finally {
      setSaving(false);
    }
  };

  const removeDropIn = async (p: Payment) => {
    if (!window.confirm(`¿Borrar la clase suelta de ${p.name} (${formatDate(fromDateKey(p.paidDate))})?`)) return;
    try {
      await deleteDoc(doc(db, "payments", p.id));
      setItems((prev) => prev.filter((x) => x.id !== p.id));
    } catch (e) {
      console.error(e);
      alert("No se pudo borrar");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-5 md:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold">📊 Resumen del mes</h2>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="border rounded-xl p-2 text-sm" />
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : (
        <div className="grid grid-cols-3 gap-3 mb-4 text-center">
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Mensualidades</p>
            <p className="font-bold text-lg">${sum(monthly).toLocaleString("es-MX")}</p>
            <p className="text-xs text-gray-400">{monthly.length} pagos</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Clases sueltas</p>
            <p className="font-bold text-lg">${sum(dropIns).toLocaleString("es-MX")}</p>
            <p className="text-xs text-gray-400">{dropIns.length} clases</p>
          </div>
          <div className="bg-green-50 rounded-xl p-3">
            <p className="text-xs text-green-700">Total</p>
            <p className="font-bold text-lg text-green-800">${sum(items).toLocaleString("es-MX")}</p>
          </div>
        </div>
      )}

      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="w-full bg-bamboo hover:bg-secundario text-white py-2.5 rounded-xl text-sm font-semibold"
        >
          + Registrar clase suelta
        </button>
      ) : (
        <div className="border rounded-xl p-4 space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre"
            className="w-full border rounded-xl p-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={day} max={dateKey()} onChange={(e) => setDay(e.target.value)} className="border rounded-xl p-2.5 text-sm" />
            <select value={classId} onChange={(e) => setClassId(e.target.value)} className="border rounded-xl p-2.5 text-sm">
              {DROP_IN_CLASSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {classLabel(c.id)}
                </option>
              ))}
            </select>
            <select
              value={type}
              onChange={(e) => {
                const t = e.target.value as PlanType;
                setType(t);
                setAmount(DROP_IN_PRICES[t]);
              }}
              className="border rounded-xl p-2.5 text-sm"
            >
              <option value="individual">Individual</option>
              <option value="pareja">Pareja</option>
            </select>
            <select value={method} onChange={(e) => setMethod(e.target.value as any)} className="border rounded-xl p-2.5 text-sm">
              <option value="efectivo">Efectivo</option>
              <option value="transferencia">Transferencia</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500">$</span>
            <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full border rounded-xl p-2.5 text-sm" />
          </div>
          <div className="flex gap-2">
            <button
              onClick={saveDropIn}
              disabled={saving}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50"
            >
              Guardar
            </button>
            <button onClick={() => setOpen(false)} className="px-4 rounded-xl border text-sm">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {dropIns.length > 0 && (
        <ul className="mt-4 divide-y text-sm">
          {dropIns.map((p) => (
            <li key={p.id} className="py-2 flex justify-between gap-2">
              <span>
                {formatDate(fromDateKey(p.paidDate), { day: "numeric", month: "short" })} · <strong>{p.name}</strong>{" "}
                <span className="text-gray-500 text-xs">{p.classId ? classLabel(p.classId).split(" · ")[0] : ""}</span>
              </span>
              <span className="flex items-center gap-3">
                ${p.amount}
                <button onClick={() => removeDropIn(p)} className="text-xs text-gray-400 hover:text-red-600">
                  Borrar
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
