import React, { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  WriteBatch,
} from "firebase/firestore";
import { ArrowLeft, MessageCircle, Phone } from "lucide-react";

import { db } from "../../firebase/firebase";
import { User } from "../../types/User";
import { CLASSES, DAY_NAMES, PLAN_WEEKLY_LIMIT } from "../../config/academia";
import {
  attendanceDocId,
  computeNextDue,
  dateKey,
  firstPaymentAmount,
  formatDate,
  fromDateKey,
  getPayState,
  guessPlan,
  monthName,
  PLAN_OPTIONS,
  planKey,
  planLabel,
  StudentPlan,
  toDate,
  waLink,
} from "../../lib/membership";
import { studentStatus } from "../../lib/users";
import AttendanceAdminCard from "./AttendanceAdminCard";

interface Props {
  user: User;
  allUsers: User[];
  onBack: () => void;
  onChanged: () => void;
}

interface Payment {
  id: string;
  type: string;
  amount: number;
  method: string;
  paidDate: string;
  status: "pending" | "approved" | "rejected";
  source?: string;
  createdAt?: any;
  previousLastPayment?: any;
  previousNextPayment?: any;
}

const card = "bg-white rounded-2xl shadow-sm border p-5 md:p-6";
const h2 = "text-lg font-bold mb-4";
const input = "w-full border rounded-xl p-3";
const btn = "bg-bamboo hover:bg-secundario text-white px-5 py-3 rounded-xl font-semibold disabled:opacity-50 transition";

export default function StudentManager({ user, allUsers, onBack, onChanged }: Props) {
  // ---------- CONTACTO ----------
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [birthdate, setBirthdate] = useState(user.birthdate);
  const [savingContact, setSavingContact] = useState(false);

  // ---------- PLAN ----------
  const [plan, setPlan] = useState<StudentPlan | null>(user.plan || guessPlan(user.paymentAmount));
  const [classes, setClasses] = useState<string[]>(user.classes || []);
  const [savingPlan, setSavingPlan] = useState(false);
  const planOpt = PLAN_OPTIONS.find((o) => o.key === planKey(plan));
  const monthly = planOpt ? planOpt.price : user.paymentAmount;

  // ---------- PAGOS ----------
  const [lastPayment, setLastPayment] = useState<any>(user.lastPayment);
  const [nextPayment, setNextPayment] = useState<any>(user.nextPayment);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [payDate, setPayDate] = useState(dateKey());
  const [payMethod, setPayMethod] = useState<"efectivo" | "transferencia">("efectivo");
  const [payAmount, setPayAmount] = useState<number>(0);
  const [paying, setPaying] = useState(false);

  // ---------- PORTAL ----------
  const [active, setActive] = useState(user.active);
  const [role, setRole] = useState<"admin" | "student">(user.role === "admin" ? "admin" : "student");
  const [courses, setCourses] = useState<Record<string, boolean>>(user.courses || {});
  const [playlists, setPlaylists] = useState<{ id: string; title: string }[]>([]);
  const [savingPortal, setSavingPortal] = useState(false);
  const [linkTo, setLinkTo] = useState("");
  const [linking, setLinking] = useState(false);

  const isFirstPayment = !lastPayment;
  const first = firstPaymentAmount(plan, monthly, classes, fromDateKey(payDate));
  const suggested = isFirstPayment ? first.amount : monthly;

  // Monto sugerido cada vez que cambia fecha/plan/clases
  useEffect(() => {
    setPayAmount(suggested);
  }, [suggested]);

  const loadPayments = async () => {
    try {
      const snap = await getDocs(query(collection(db, "payments"), where("uid", "==", user.id)));
      setPayments(
        snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as any) }) as Payment)
          .sort((a, b) => b.paidDate.localeCompare(a.paidDate) || (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0))
      );
    } catch (e) {
      console.error("Error cargando pagos", e);
    }
  };

  useEffect(() => {
    loadPayments();
    if (!user.noAccount) {
      getDocs(collection(db, "playlists"))
        .then((snap) => setPlaylists(snap.docs.map((d) => ({ id: d.id, title: d.data().title || "Curso sin nombre" }))))
        .catch((e) => console.error(e));
    }
  }, [user.id]);

  // =====================================================
  // ACCIONES
  // =====================================================

  const saveContact = async () => {
    const digits = (phone || "").replace(/\D/g, "");
    const clean = digits.length === 12 && digits.startsWith("52") ? digits.slice(2) : digits;
    if (clean && clean.length !== 10) return alert("El teléfono debe tener 10 dígitos");
    if (!firstName.trim()) return alert("Escribe el nombre");
    try {
      setSavingContact(true);
      await updateDoc(doc(db, "users", user.id), {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        displayName: `${firstName.trim()} ${lastName.trim()}`.trim(),
        phone: clean,
        birthdate,
        ...(user.noAccount ? { email: email.trim() } : {}),
      });
      setPhone(clean);
      onChanged();
      alert("Contacto guardado");
    } catch (e) {
      console.error(e);
      alert("No se pudo guardar");
    } finally {
      setSavingContact(false);
    }
  };

  const savePlan = async () => {
    if (!plan) return alert("Elige un plan");
    try {
      setSavingPlan(true);
      await updateDoc(doc(db, "users", user.id), { plan, classes, paymentAmount: monthly });
      onChanged();
      alert("Plan guardado");
    } catch (e) {
      console.error(e);
      alert("No se pudo guardar el plan");
    } finally {
      setSavingPlan(false);
    }
  };

  const registerPayment = async () => {
    if (!payAmount || payAmount <= 0) return alert("Escribe el monto");
    const paid = fromDateKey(payDate);
    const forMonth = isFirstPayment ? first.forMonth : null;
    const next = computeNextDue(nextPayment, paid, forMonth);
    if (!window.confirm(`¿Registrar $${payAmount} (${payMethod})? Su siguiente pago quedará del 1 al 5 de ${monthName(next.toDate())}.`)) return;
    try {
      setPaying(true);
      const last = Timestamp.fromDate(paid);
      const batch = writeBatch(db);
      batch.update(doc(db, "users", user.id), { lastPayment: last, nextPayment: next, paymentStatus: "active" });
      batch.set(doc(collection(db, "payments")), {
        uid: user.id,
        displayName: user.displayName,
        type: "mensualidad",
        amount: Number(payAmount),
        method: payMethod,
        paidDate: payDate,
        forMonth: forMonth || null,
        status: "approved",
        source: "admin",
        createdAt: serverTimestamp(),
        appliedNextPayment: next,
        previousLastPayment: lastPayment || null,
        previousNextPayment: nextPayment || null,
      });
      await batch.commit();
      setLastPayment(last);
      setNextPayment(next);
      setPayDate(dateKey());
      await loadPayments();
      onChanged();
    } catch (e) {
      console.error(e);
      alert("No se pudo registrar el pago");
    } finally {
      setPaying(false);
    }
  };

  // Solo se puede anular el último pago de mensualidad confirmado
  const lastApproved = payments.find((p) => p.type === "mensualidad" && p.status === "approved");

  const cancelPayment = async (p: Payment) => {
    if (!window.confirm(`¿Anular el pago de $${p.amount} del ${formatDate(fromDateKey(p.paidDate))}? Su fecha de pago regresa a como estaba.`)) return;
    try {
      const batch = writeBatch(db);
      if ("previousNextPayment" in p) {
        batch.update(doc(db, "users", user.id), {
          lastPayment: p.previousLastPayment || null,
          nextPayment: p.previousNextPayment || null,
        });
      }
      batch.delete(doc(db, "payments", p.id));
      await batch.commit();
      if ("previousNextPayment" in p) {
        setLastPayment(p.previousLastPayment || null);
        setNextPayment(p.previousNextPayment || null);
      } else {
        alert("Pago borrado. Era un pago anterior a esta versión: revisa a mano su fecha de pago.");
      }
      await loadPayments();
      onChanged();
    } catch (e) {
      console.error(e);
      alert("No se pudo anular");
    }
  };

  const savePortal = async (override?: Partial<{ active: boolean }>) => {
    try {
      setSavingPortal(true);
      const nextActive = override?.active ?? active;
      await updateDoc(doc(db, "users", user.id), { active: nextActive, role, courses });
      setActive(nextActive);
      onChanged();
      alert(override ? "Alumno aprobado" : "Portal actualizado");
    } catch (e) {
      console.error(e);
      alert("No se pudo guardar");
    } finally {
      setSavingPortal(false);
    }
  };

  const toggleArchive = async () => {
    const msg = user.archived
      ? `¿Restaurar a ${user.displayName}?`
      : `¿Eliminar a ${user.displayName}?\n\nSe quita de tu lista, del pase de lista y de recordatorios${
          user.noAccount ? "" : ", y ya no podrá entrar al portal"
        }. Sus pagos y asistencia se conservan. Puedes restaurarlo desde Alumnos > Archivados.`;
    if (!window.confirm(msg)) return;
    try {
      await updateDoc(
        doc(db, "users", user.id),
        user.archived
          ? { archived: false, active: true }
          : { archived: true, active: false, archivedAt: serverTimestamp() }
      );
      onBack();
    } catch (e) {
      console.error(e);
      alert("No se pudo actualizar");
    }
  };

  // Pasar historial de un alumno sin cuenta a su cuenta nueva
  const linkCandidates = allUsers
    .filter((u) => u.id !== user.id && u.role !== "admin" && !u.noAccount && !u.archived)
    .sort((a, b) => Number(a.active) - Number(b.active) || a.displayName.localeCompare(b.displayName));

  const linkAccount = async () => {
    const target = allUsers.find((u) => u.id === linkTo);
    if (!target) return;
    if (
      !window.confirm(
        `¿Vincular a ${user.displayName} con la cuenta de ${target.displayName} (${target.email})?\n\nSe pasan su plan, clases, pagos y asistencia a esa cuenta, se aprueba y esta ficha sin cuenta se borra.`
      )
    )
      return;
    try {
      setLinking(true);
      const [att, pays] = await Promise.all([
        getDocs(query(collection(db, "attendance"), where("uid", "==", user.id))),
        getDocs(query(collection(db, "payments"), where("uid", "==", user.id))),
      ]);
      const ops: ((b: WriteBatch) => void)[] = [];
      ops.push((b) =>
        b.update(doc(db, "users", target.id), {
          plan: plan || null,
          classes,
          paymentAmount: monthly,
          ...(lastPayment ? { lastPayment } : {}),
          ...(nextPayment ? { nextPayment, paymentStatus: "active" } : {}),
          active: true,
          phone: target.phone || phone || "",
          birthdate: target.birthdate || birthdate || "",
        })
      );
      att.docs.forEach((d) => {
        const a = d.data();
        ops.push((b) =>
          b.set(doc(db, "attendance", attendanceDocId(target.id, a.date, a.classId)), {
            ...a,
            uid: target.id,
            displayName: target.displayName,
          })
        );
        ops.push((b) => b.delete(d.ref));
      });
      pays.docs.forEach((d) => ops.push((b) => b.update(d.ref, { uid: target.id, displayName: target.displayName })));
      ops.push((b) => b.delete(doc(db, "users", user.id)));

      for (let i = 0; i < ops.length; i += 400) {
        const batch = writeBatch(db);
        ops.slice(i, i + 400).forEach((op) => op(batch));
        await batch.commit();
      }
      alert("Cuenta vinculada");
      onBack();
    } catch (e) {
      console.error(e);
      alert("No se pudo vincular");
    } finally {
      setLinking(false);
    }
  };

  // =====================================================
  // VISTA
  // =====================================================

  const st = studentStatus({ ...user, active, lastPayment, nextPayment });
  const pay = getPayState(nextPayment);
  const limit = plan ? PLAN_WEEKLY_LIMIT[plan.tier] : null;
  const cleanPhone = (phone || "").replace(/\D/g, "");

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-5 text-negro">
      {/* ENCABEZADO */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="w-11 h-11 shrink-0 rounded-xl bg-white/10 hover:bg-white/20 text-calido flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-calido truncate">{user.displayName}</h1>
          <p className="text-sm text-gray-400 truncate">
            {planLabel(plan)}
            {user.noAccount ? " · sin cuenta" : user.email ? ` · ${user.email}` : ""}
          </p>
        </div>
        <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold ${st.cls}`}>{st.label}</span>
      </div>

      {/* POR APROBAR */}
      {!active && !user.noAccount && !user.archived && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-blue-900 text-sm">
            Se registró en el portal y está esperando que lo apruebes. Revisa su plan y clases y apruébalo.
          </p>
          <button onClick={() => savePortal({ active: true })} disabled={savingPortal} className={btn}>
            Aprobar
          </button>
        </div>
      )}

      {/* 1. CONTACTO */}
      <section className={card}>
        <h2 className={h2}>📇 Contacto</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm text-gray-500">
            Nombre
            <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className={`${input} mt-1 text-gray-900`} />
          </label>
          <label className="text-sm text-gray-500">
            Apellido
            <input value={lastName} onChange={(e) => setLastName(e.target.value)} className={`${input} mt-1 text-gray-900`} />
          </label>
          <label className="text-sm text-gray-500">
            Teléfono
            <div className="flex gap-2 mt-1">
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10 dígitos"
                className={`${input} text-gray-900`}
              />
              {cleanPhone.length >= 10 && (
                <>
                  <a href={waLink(cleanPhone, "")} target="_blank" rel="noopener noreferrer" title="WhatsApp" className="shrink-0 w-12 rounded-xl bg-[#25D366] text-white flex items-center justify-center">
                    <MessageCircle className="w-5 h-5" />
                  </a>
                  <a href={`tel:${cleanPhone}`} title="Llamar" className="shrink-0 w-12 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center">
                    <Phone className="w-5 h-5" />
                  </a>
                </>
              )}
            </div>
          </label>
          <label className="text-sm text-gray-500">
            Cumpleaños
            <input type="date" value={birthdate} onChange={(e) => setBirthdate(e.target.value)} className={`${input} mt-1 text-gray-900`} />
          </label>
          <label className="text-sm text-gray-500 sm:col-span-2">
            Correo {user.noAccount ? "(opcional)" : "(de su cuenta, no se puede cambiar aquí)"}
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!user.noAccount}
              className={`${input} mt-1 text-gray-900 disabled:bg-gray-50 disabled:text-gray-500`}
            />
          </label>
        </div>
        <button onClick={saveContact} disabled={savingContact} className={`${btn} w-full mt-4`}>
          {savingContact ? "Guardando..." : "Guardar contacto"}
        </button>
      </section>

      {/* 2. PLAN */}
      <section className={card}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">💃 Plan y clases</h2>
          {planOpt && <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold">${monthly} al mes</span>}
        </div>
        <select
          value={planKey(plan)}
          onChange={(e) => {
            const o = PLAN_OPTIONS.find((x) => x.key === e.target.value);
            if (o) setPlan(o.plan);
          }}
          className={input}
        >
          <option value="">Elegir plan…</option>
          {PLAN_OPTIONS.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>

        <p className="text-sm font-semibold mt-5 mb-2">Clases a las que viene</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {CLASSES.map((c) => {
            const on = classes.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setClasses((p) => (on ? p.filter((x) => x !== c.id) : [...p, c.id]))}
                className={`text-left border rounded-xl p-3 text-sm transition ${on ? "bg-green-50 border-green-500" : "hover:bg-gray-50"}`}
              >
                <span className="font-semibold">
                  {on ? "✓ " : ""}
                  {c.name}
                </span>
                <span className="block text-xs text-gray-500">
                  {DAY_NAMES[c.day]} {c.time}
                </span>
              </button>
            );
          })}
        </div>
        {limit !== null && classes.length > limit && (
          <p className="text-xs text-yellow-700 mt-2">
            Marcaste {classes.length} clases y su plan cubre {limit} por semana. Si alterna está bien; el pase de lista te avisa si se pasa.
          </p>
        )}
        <button onClick={savePlan} disabled={savingPlan} className={`${btn} w-full mt-4`}>
          {savingPlan ? "Guardando..." : "Guardar plan y clases"}
        </button>
      </section>

      {/* 3. PAGOS */}
      <section className={card}>
        <h2 className={h2}>💳 Pagos</h2>

        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-gray-500">Último pago</p>
            <p className="font-semibold">{lastPayment ? formatDate(lastPayment) : "Ninguno"}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-gray-500">Siguiente pago</p>
            <p className="font-semibold">{pay.due ? `1 al 5 de ${monthName(pay.due)}` : "Sin fecha"}</p>
          </div>
        </div>

        <div className="border rounded-xl p-4 space-y-3">
          <p className="font-semibold">Registrar pago</p>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={payDate} max={dateKey()} onChange={(e) => setPayDate(e.target.value)} className="border rounded-xl p-2.5 text-sm" />
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as any)} className="border rounded-xl p-2.5 text-sm">
              <option value="efectivo">Efectivo</option>
              <option value="transferencia">Transferencia</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500">$</span>
            <input type="number" value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} className="w-full border rounded-xl p-2.5" />
          </div>
          {isFirstPayment && <p className="text-xs text-gray-500">Primer pago · {first.note}</p>}
          <button onClick={registerPayment} disabled={paying} className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50">
            {paying ? "Registrando..." : `Registrar $${payAmount || 0}`}
          </button>
        </div>

        {payments.length > 0 && (
          <ul className="mt-4 divide-y text-sm">
            {payments.slice(0, 12).map((p) => (
              <li key={p.id} className="py-2 flex items-center justify-between gap-2">
                <span>
                  {formatDate(fromDateKey(p.paidDate), { day: "numeric", month: "short", year: "2-digit" })} · ${p.amount}{" "}
                  <span className="text-xs text-gray-500">
                    {p.method}
                    {p.status === "pending" ? " · por confirmar" : p.status === "rejected" ? " · rechazado" : ""}
                  </span>
                </span>
                {lastApproved?.id === p.id && (
                  <button onClick={() => cancelPayment(p)} className="text-xs text-gray-400 hover:text-red-600">
                    Anular
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. ASISTENCIA */}
      <AttendanceAdminCard uid={user.id} displayName={user.displayName} />

      {/* 5. PORTAL */}
      <section className={card}>
        <h2 className={h2}>🌐 Portal en línea</h2>
        {user.noAccount ? (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Este alumno no tiene cuenta. Si después se registra con correo, vincúlalo aquí para pasarle su historial.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <select value={linkTo} onChange={(e) => setLinkTo(e.target.value)} className={input}>
                <option value="">Elegir su cuenta…</option>
                {linkCandidates.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName} · {u.email}
                    {!u.active ? " (por aprobar)" : ""}
                  </option>
                ))}
              </select>
              <button onClick={linkAccount} disabled={!linkTo || linking} className={btn}>
                {linking ? "Vinculando..." : "Vincular"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-sm text-gray-500">
                Acceso
                <select value={active ? "1" : "0"} onChange={(e) => setActive(e.target.value === "1")} className={`${input} mt-1 text-gray-900`}>
                  <option value="1">Activo</option>
                  <option value="0">Sin acceso</option>
                </select>
              </label>
              <label className="text-sm text-gray-500">
                Rol
                <select value={role} onChange={(e) => setRole(e.target.value === "admin" ? "admin" : "student")} className={`${input} mt-1 text-gray-900`}>
                  <option value="student">Alumno</option>
                  <option value="admin">Administrador</option>
                </select>
              </label>
            </div>
            <div>
              <p className="text-sm font-semibold mb-2">Cursos online (videos de Práctica en casa)</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {playlists.map((pl) => (
                  <label key={pl.id} className={`border rounded-xl p-3 text-sm flex items-center justify-between cursor-pointer ${courses[pl.id] ? "bg-green-50 border-green-400" : ""}`}>
                    {pl.title}
                    <input
                      type="checkbox"
                      checked={!!courses[pl.id]}
                      onChange={(e) => setCourses((p) => ({ ...p, [pl.id]: e.target.checked }))}
                      className="w-5 h-5 accent-green-600"
                    />
                  </label>
                ))}
                {playlists.length === 0 && <p className="text-xs text-gray-400">Cargando cursos…</p>}
              </div>
            </div>
            <button onClick={() => savePortal()} disabled={savingPortal} className={`${btn} w-full`}>
              {savingPortal ? "Guardando..." : "Guardar portal"}
            </button>
          </div>
        )}
      </section>

      {/* 6. ELIMINAR */}
      <section className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${user.archived ? "bg-white" : "bg-red-50 border-red-200"}`}>
        <p className="text-sm text-gray-700">
          {user.archived ? "Alumno archivado. Su historial se conserva." : "Quitarlo de tu lista. Su historial se conserva y lo puedes restaurar."}
        </p>
        <button
          onClick={toggleArchive}
          className={`px-5 py-3 rounded-xl font-semibold text-white ${user.archived ? "bg-bamboo hover:bg-secundario" : "bg-red-600 hover:bg-red-700"}`}
        >
          {user.archived ? "Restaurar alumno" : "Eliminar alumno"}
        </button>
      </section>
    </div>
  );
}
