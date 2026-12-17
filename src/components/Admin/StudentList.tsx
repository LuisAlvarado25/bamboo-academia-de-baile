import React, { useMemo, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { MessageCircle, Search, X } from "lucide-react";

import { db } from "../../firebase/firebase";
import { User } from "../../types/User";
import { CLASSES, DAY_NAMES } from "../../config/academia";
import { PLAN_OPTIONS, planLabel, waLink } from "../../lib/membership";
import { studentStatus, StatusKey } from "../../lib/users";

interface Props {
  users: User[];
  onOpen: (u: User) => void;
  /** Se llama con el id del alumno nuevo */
  onCreated: (id: string) => void;
}

type Filter = "todos" | "approval" | "pagar" | "late" | "sinplan" | "archived";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "todos", label: "Todos" },
  { key: "approval", label: "Por aprobar" },
  { key: "pagar", label: "Por pagar" },
  { key: "late", label: "Vencidos" },
  { key: "sinplan", label: "Sin plan" },
  { key: "archived", label: "Archivados" },
];

const matches = (f: Filter, u: User, k: StatusKey) => {
  if (f === "archived") return k === "archived";
  if (k === "archived") return false;
  if (f === "todos") return true;
  if (f === "approval") return k === "approval";
  if (f === "pagar") return k === "open" || k === "soon";
  if (f === "late") return k === "late";
  if (f === "sinplan") return !u.plan;
  return true;
};

export default function StudentList({ users, onOpen, onCreated }: Props) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");
  const [showNew, setShowNew] = useState(false);

  const students = useMemo(
    () => users.filter((u) => u.role !== "admin").sort((a, b) => a.displayName.localeCompare(b.displayName)),
    [users]
  );

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { todos: 0, approval: 0, pagar: 0, late: 0, sinplan: 0, archived: 0 };
    students.forEach((u) => {
      const k = studentStatus(u).key;
      FILTERS.forEach((f) => {
        if (matches(f.key, u, k)) c[f.key]++;
      });
    });
    return c;
  }, [students]);

  const term = q.trim().toLowerCase();
  const list = students.filter((u) => {
    if (!matches(filter, u, studentStatus(u).key)) return false;
    if (!term) return true;
    return (
      u.displayName.toLowerCase().includes(term) ||
      u.phone.includes(term) ||
      u.email.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre o teléfono"
            className="w-full border rounded-xl pl-9 pr-3 py-3 bg-white"
          />
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="bg-bamboo hover:bg-secundario text-white px-5 py-3 rounded-xl font-semibold"
        >
          + Nuevo alumno
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-semibold border transition ${
              filter === f.key ? "bg-bamboo text-white border-bamboo" : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {f.label} <span className="opacity-70">{counts[f.key]}</span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow divide-y">
        {list.length === 0 && <p className="p-6 text-sm text-gray-500 text-center">No hay alumnos en esta vista.</p>}
        {list.map((u) => {
          const st = studentStatus(u);
          return (
            <div
              key={u.id}
              onClick={() => onOpen(u)}
              className="p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition"
            >
              <div className="w-11 h-11 shrink-0 rounded-full bg-bamboo text-white font-bold flex items-center justify-center">
                {u.displayName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">
                  {u.displayName}
                  {u.noAccount && <span className="ml-2 text-[10px] font-normal bg-gray-100 text-gray-500 rounded px-1.5 py-0.5">sin cuenta</span>}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {u.plan ? planLabel(u.plan) : "Sin plan"}
                  {u.plan ? ` · $${u.paymentAmount}` : ""}
                </p>
              </div>
              <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-bold ${st.cls}`}>{st.label}</span>
              {u.phone && (
                <a
                  href={waLink(u.phone, "")}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  title="WhatsApp"
                  className="shrink-0 w-9 h-9 rounded-full bg-[#25D366]/10 text-[#128C7E] flex items-center justify-center"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
            </div>
          );
        })}
      </div>

      {showNew && (
        <NewStudentForm
          onClose={() => setShowNew(false)}
          onCreated={(id) => {
            setShowNew(false);
            onCreated(id);
          }}
        />
      )}
    </div>
  );
}

// =====================================================
// NUEVO ALUMNO (sin correo / sin cuenta)
// =====================================================

function NewStudentForm({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [planKey, setPlanKey] = useState("");
  const [classes, setClasses] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const opt = PLAN_OPTIONS.find((o) => o.key === planKey);

  const save = async () => {
    const digits = phone.replace(/\D/g, "");
    if (!firstName.trim()) return alert("Escribe el nombre");
    if (digits && digits.length !== 10) return alert("El teléfono debe tener 10 dígitos");
    try {
      setSaving(true);
      const ref = await addDoc(collection(db, "users"), {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        displayName: `${firstName.trim()} ${lastName.trim()}`.trim(),
        phone: digits,
        birthdate,
        email: "",
        role: "student",
        active: true,
        noAccount: true,
        courses: {},
        plan: opt ? opt.plan : null,
        classes,
        paymentAmount: opt ? opt.price : 0,
        paymentType: "monthly",
        lastPayment: null,
        nextPayment: null,
        paymentStatus: "pending",
        inscriptionDate: serverTimestamp(),
        createdAt: serverTimestamp(),
      });
      onCreated(ref.id);
    } catch (e) {
      console.error(e);
      alert("No se pudo crear el alumno");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg">Nuevo alumno</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-gray-500 -mt-2">
          Para alumnos sin correo. Funciona igual que los demás, solo que no entra al portal.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Nombre" className="border rounded-xl p-3" />
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Apellido" className="border rounded-xl p-3" />
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Teléfono (10 dígitos)"
            className="border rounded-xl p-3"
          />
          <label className="text-xs text-gray-500">
            Cumpleaños
            <input type="date" value={birthdate} onChange={(e) => setBirthdate(e.target.value)} className="w-full border rounded-xl p-2.5 text-sm text-gray-900" />
          </label>
        </div>

        <select value={planKey} onChange={(e) => setPlanKey(e.target.value)} className="w-full border rounded-xl p-3">
          <option value="">Plan…</option>
          {PLAN_OPTIONS.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>

        <div>
          <p className="text-sm font-semibold mb-2">Clases a las que viene</p>
          <div className="grid grid-cols-2 gap-2">
            {CLASSES.map((c) => {
              const on = classes.includes(c.id);
              return (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => setClasses((p) => (on ? p.filter((x) => x !== c.id) : [...p, c.id]))}
                  className={`text-left border rounded-xl p-2.5 text-sm ${on ? "bg-green-50 border-green-400" : ""}`}
                >
                  <span className="font-semibold">{c.name}</span>
                  <span className="block text-xs text-gray-500">
                    {DAY_NAMES[c.day]} {c.time}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={save}
          disabled={saving}
          className="w-full bg-bamboo hover:bg-secundario text-white py-3 rounded-xl font-bold disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Crear alumno"}
        </button>
      </div>
    </div>
  );
}
