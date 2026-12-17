import React, { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import {
  CalendarCheck,
  CreditCard,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  Megaphone,
  Copy,
  MessageCircle,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import { withRetry } from "../../lib/retry";
import { PAYMENT_INFO } from "../../config/academia";
import {
  classLabel,
  dateKey,
  formatDate,
  fromDateKey,
  getPayState,
  monthKey,
  monthName,
  planAmount,
  planLabel,
  firstPaymentAmount,
  StudentPlan,
  toDate,
  waLink,
} from "../../lib/membership";

interface Props {
  uid: string;
  displayName: string;
}

interface Payment {
  id: string;
  type: "mensualidad" | "suelta";
  amount: number;
  method: "efectivo" | "transferencia";
  paidDate: string;
  reference?: string;
  status: "pending" | "approved" | "rejected";
  createdAt?: any;
  rejectReason?: string;
}

interface Attendance {
  date: string;
  classId: string;
}

export default function MembershipPanel({ uid, displayName }: Props) {
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<StudentPlan | null>(null);
  const [fallbackAmount, setFallbackAmount] = useState(0);
  const [nextPayment, setNextPayment] = useState<any>(null);
  const [lastPayment, setLastPayment] = useState<any>(null);
  const [classIds, setClassIds] = useState<string[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notice, setNotice] = useState<string>("");
  const [reload, setReload] = useState(0);

  // Modal
  const [showForm, setShowForm] = useState(false);
  const [sentAmount, setSentAmount] = useState<number | null>(null);
  const [method, setMethod] = useState<"efectivo" | "transferencia">("transferencia");
  const [paidDate, setPaidDate] = useState(dateKey());
  const [reference, setReference] = useState("");
  const [formAmount, setFormAmount] = useState(0);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [userSnap, attSnap, paySnap, noticeSnap] = await withRetry(() => Promise.all([
          getDoc(doc(db, "users", uid)),
          getDocs(query(collection(db, "attendance"), where("uid", "==", uid))),
          getDocs(query(collection(db, "payments"), where("uid", "==", uid))),
          getDoc(doc(db, "config", "aviso")).catch(() => null),
        ]));
        if (!alive) return;

        if (userSnap.exists()) {
          const u = userSnap.data();
          setPlan(u.plan || null);
          setFallbackAmount(u.paymentAmount ?? 0);
          setNextPayment(u.nextPayment || null);
          setLastPayment(u.lastPayment || null);
          setClassIds(u.classes || []);
        }

        setAttendance(
          attSnap.docs
            .map((d) => ({ date: d.data().date, classId: d.data().classId }) as Attendance)
            .filter((a) => a.date)
            .sort((a, b) => b.date.localeCompare(a.date))
        );

        setPayments(
          paySnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as any) }) as Payment)
            .filter((p) => p.type === "mensualidad")
            .sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0))
        );

        const n = noticeSnap && noticeSnap.exists() ? noticeSnap.data() : null;
        setNotice(n && n.active && n.text ? String(n.text) : "");
      } catch (e) {
        console.error("Error cargando membresía", e);
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [uid, reload]);

  const fullAmount = planAmount(plan, fallbackAmount);
  const isFirstPayment = !lastPayment;
  const first = firstPaymentAmount(plan, fullAmount, classIds, new Date());
  const amountDue = isFirstPayment ? first.amount : fullAmount;
  const isProrated = isFirstPayment && first.classes !== null && amountDue !== fullAmount;

  const pending = payments.find((p) => p.status === "pending");
  const { state, due, daysLate } = getPayState(nextPayment);
  const dueMonth = due ? monthName(due) : "";

  const statusText: Record<string, { title: string; cls: string }> = {
    none: { title: "Aún no tienes pago registrado", cls: "border-gray-700 text-gray-200" },
    ok: { title: `Estás al corriente. Tu siguiente pago es del 1 al 5 de ${dueMonth}.`, cls: "border-bamboo text-green-300" },
    soon: { title: `Ya casi: tu pago de ${dueMonth} es del 1 al 5.`, cls: "border-dorado text-dorado" },
    open: { title: `Toca pagar ${dueMonth}: tienes hasta el día 5.`, cls: "border-dorado text-dorado" },
    late: { title: `Tu pago de ${dueMonth} quedó pendiente (${daysLate} día${daysLate === 1 ? "" : "s"} de atraso).`, cls: "border-red-500/60 text-red-300" },
  };
  const st = statusText[state];

  const thisMonth = monthKey();
  const monthCount = attendance.filter((a) => a.date.startsWith(thisMonth)).length;

  const openForm = () => {
    setFormAmount(amountDue);
    setPaidDate(dateKey());
    setReference("");
    setSentAmount(null);
    setShowForm(true);
  };

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(PAYMENT_INFO.cuenta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* el número sigue visible para copiarlo a mano */
    }
  };

  const comprobanteText = (amount: number) =>
    `Hola, soy ${displayName}. Te mando el comprobante de mi mensualidad de $${amount} (${formatDate(fromDateKey(paidDate))}).`;

  const submit = async () => {
    if (!formAmount || formAmount <= 0) {
      alert("Escribe el monto que pagaste");
      return;
    }
    try {
      setSending(true);
      await addDoc(collection(db, "payments"), {
        uid,
        displayName,
        type: "mensualidad",
        amount: Number(formAmount),
        method,
        paidDate,
        forMonth: isFirstPayment ? first.forMonth : null,
        reference: reference.trim(),
        status: "pending",
        source: "alumno",
        createdAt: serverTimestamp(),
      });
      setSentAmount(Number(formAmount));
      setReload((n) => n + 1);
    } catch (e) {
      console.error(e);
      alert("No se pudo enviar tu reporte. Intenta de nuevo.");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#181818] border border-gray-800 rounded-2xl p-6 text-gray-500 text-sm">
        Cargando tu membresía...
      </div>
    );
  }

  return (
    <section className="space-y-4">
      {/* ---------- AVISO ---------- */}
      {notice && (
        <div className="bg-dorado/10 border border-dorado/40 rounded-2xl px-5 py-4 flex gap-3 text-calido">
          <Megaphone className="w-5 h-5 text-dorado shrink-0 mt-0.5" />
          <p className="text-sm whitespace-pre-line">{notice}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* ---------- PAGO ---------- */}
        <div className={`bg-[#181818] border rounded-2xl p-5 flex flex-col gap-4 ${st.cls.split(" ")[0]}`}>
          <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest uppercase text-dorado">
            <CreditCard className="w-4 h-4" /> Mi mensualidad
          </div>

          <div>
            <p className={`font-bold text-lg leading-snug ${st.cls.split(" ").slice(1).join(" ")}`}>{st.title}</p>
            <p className="text-gray-400 text-sm mt-1">
              {planLabel(plan)}
              {fullAmount > 0 && (
                <>
                  {" "}· <span className="text-calido font-semibold">${isFirstPayment ? amountDue : fullAmount} MXN</span>
                  {isProrated && <span className="text-gray-500"> (proporcional: te quedan {first.classes} clase{first.classes === 1 ? "" : "s"} este mes)</span>}
                </>
              )}
            </p>
            {lastPayment && (
              <p className="text-gray-500 text-xs mt-1">Último pago: {formatDate(lastPayment)}</p>
            )}
          </div>

          {pending ? (
            <div className="bg-black/30 border border-gray-800 rounded-xl p-3 text-sm text-gray-300 flex items-start gap-2">
              <Clock className="w-4 h-4 text-dorado shrink-0 mt-0.5" />
              <span>
                Reportaste ${pending.amount} ({pending.method}) el {formatDate(fromDateKey(pending.paidDate))}. El profe
                lo confirma en cuanto lo vea.
              </span>
            </div>
          ) : (
            state !== "ok" && (
              <button
                onClick={openForm}
                className="w-full bg-bamboo hover:bg-bamboo-light text-white font-semibold py-3 rounded-xl transition"
              >
                Ya pagué · Reportar pago
              </button>
            )
          )}

          {!pending && state === "ok" && (
            <button onClick={openForm} className="text-xs text-gray-500 hover:text-gray-300 underline self-start">
              ¿Quieres adelantar tu pago? Repórtalo aquí
            </button>
          )}

          {payments.filter((p) => p.status !== "pending").length > 0 && (
            <ul className="space-y-1.5 border-t border-gray-800 pt-3">
              {payments
                .filter((p) => p.status !== "pending")
                .slice(0, 3)
                .map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1.5">
                      {p.status === "approved" ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-red-400" />
                      )}
                      {formatDate(fromDateKey(p.paidDate), { day: "numeric", month: "short" })} · ${p.amount}
                    </span>
                    <span className="text-right">
                      {p.status === "approved" ? "Confirmado" : `No confirmado${p.rejectReason ? `: ${p.rejectReason}` : ""}`}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </div>

        {/* ---------- ASISTENCIA ---------- */}
        <div className="bg-[#181818] border border-gray-800 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest uppercase text-dorado">
            <CalendarCheck className="w-4 h-4" /> Mi asistencia
          </div>

          <div className="flex items-end gap-3">
            <span className="text-4xl font-bold text-calido leading-none">{monthCount}</span>
            <span className="text-gray-400 text-sm pb-1">
              clase{monthCount === 1 ? "" : "s"} este mes · {attendance.length} en total
            </span>
          </div>

          {attendance.length === 0 ? (
            <p className="text-xs text-gray-500">Aquí vas a ver las clases a las que has venido.</p>
          ) : (
            <ul className="space-y-1.5 border-t border-gray-800 pt-3">
              {attendance.slice(0, 6).map((a) => (
                <li key={`${a.date}_${a.classId}`} className="flex justify-between text-xs text-gray-400">
                  <span>{formatDate(fromDateKey(a.date), { weekday: "short", day: "numeric", month: "short" })}</span>
                  <span className="text-gray-300">{classLabel(a.classId).split(" · ")[0]}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* ---------- MODAL REPORTAR PAGO ---------- */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-4"
          onClick={() => !sending && setShowForm(false)}
        >
          <div
            className="bg-[#181818] border border-gray-800 rounded-2xl w-full max-w-md p-6 space-y-4 text-calido max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{sentAmount !== null ? "¡Listo!" : "Reportar pago"}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {sentAmount !== null ? (
              <>
                <p className="text-sm text-gray-300">
                  Tu pago quedó reportado. El profe lo confirma y se actualiza tu estado.
                </p>
                {method === "transferencia" && (
                  <a
                    href={waLink(PAYMENT_INFO.whatsappComprobante, comprobanteText(sentAmount))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:brightness-95 text-white font-semibold py-3 rounded-xl transition"
                  >
                    <MessageCircle className="w-5 h-5" /> Enviar comprobante por WhatsApp
                  </a>
                )}
                <button
                  onClick={() => setShowForm(false)}
                  className="w-full border border-gray-800 text-gray-300 py-3 rounded-xl text-sm"
                >
                  Cerrar
                </button>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {(["transferencia", "efectivo"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMethod(m)}
                      className={`py-2.5 rounded-xl border text-sm font-semibold capitalize transition ${
                        method === m ? "bg-bamboo/30 border-bamboo text-white" : "border-gray-800 text-gray-400 hover:text-white"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {method === "transferencia" ? (
                  <div className="bg-black/30 border border-gray-800 rounded-xl p-4 text-sm space-y-1.5">
                    <p className="text-gray-400">
                      Banco: <span className="text-calido">{PAYMENT_INFO.banco}</span>
                    </p>
                    <p className="text-gray-400">
                      A nombre de: <span className="text-calido">{PAYMENT_INFO.beneficiario}</span>
                    </p>
                    <p className="text-gray-400 flex items-center gap-2 flex-wrap">
                      Cuenta: <span className="text-calido font-mono">{PAYMENT_INFO.cuenta}</span>
                      <button onClick={copyAccount} className="text-dorado text-xs flex items-center gap-1">
                        <Copy className="w-3.5 h-3.5" /> {copied ? "Copiada" : "Copiar"}
                      </button>
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 bg-black/30 border border-gray-800 rounded-xl p-3">
                    Si ya le diste el efectivo al profe, repórtalo aquí para que quede registrado.
                  </p>
                )}

                <label className="block text-sm">
                  <span className="text-gray-400">Monto</span>
                  <input
                    type="number"
                    value={formAmount}
                    onChange={(e) => setFormAmount(Number(e.target.value))}
                    className="mt-1 w-full bg-black/40 border border-gray-800 rounded-xl p-3 text-white"
                  />
                </label>

                <label className="block text-sm">
                  <span className="text-gray-400">¿Qué día pagaste?</span>
                  <input
                    type="date"
                    value={paidDate}
                    max={dateKey()}
                    onChange={(e) => setPaidDate(e.target.value)}
                    className="mt-1 w-full bg-black/40 border border-gray-800 rounded-xl p-3 text-white"
                  />
                </label>

                <label className="block text-sm">
                  <span className="text-gray-400">
                    {method === "transferencia" ? "Referencia o quién transfirió (opcional)" : "Nota (opcional)"}
                  </span>
                  <input
                    type="text"
                    value={reference}
                    maxLength={120}
                    onChange={(e) => setReference(e.target.value)}
                    className="mt-1 w-full bg-black/40 border border-gray-800 rounded-xl p-3 text-white"
                  />
                </label>

                <button
                  onClick={submit}
                  disabled={sending}
                  className="w-full bg-bamboo hover:bg-bamboo-light text-white font-semibold py-3 rounded-xl transition disabled:opacity-50"
                >
                  {sending ? "Enviando..." : "Reportar pago"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
