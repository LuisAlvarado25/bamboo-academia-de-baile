import React, { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";
import { computeNextDue, formatDate, fromDateKey, monthName, toDate } from "../../lib/membership";

interface Payment {
  id: string;
  uid: string;
  displayName: string;
  amount: number;
  method: string;
  paidDate: string;
  forMonth?: string | null;
  reference?: string;
  createdAt?: any;
}

interface Props {
  onChanged?: () => void;
}

export default function PendingPayments({ onChanged }: Props) {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    getDocs(query(collection(db, "payments"), where("status", "==", "pending")))
      .then((snap) =>
        setItems(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as any) }) as Payment)
            .sort((a, b) => (toDate(a.createdAt)?.getTime() || 0) - (toDate(b.createdAt)?.getTime() || 0))
        )
      )
      .catch((e) => console.error("Error cargando pagos pendientes", e))
      .finally(() => setLoading(false));
  }, []);

  const approve = async (p: Payment) => {
    try {
      setBusyId(p.id);
      const userRef = doc(db, "users", p.uid);
      const userSnap = await getDoc(userRef);
      const current = userSnap.exists() ? userSnap.data() : {};
      const currentNext = (current as any).nextPayment || null;
      const currentLast = (current as any).lastPayment || null;

      const paid = fromDateKey(p.paidDate);
      const next = computeNextDue(currentNext, paid, p.forMonth);

      const batch = writeBatch(db);
      batch.update(userRef, {
        lastPayment: Timestamp.fromDate(paid),
        nextPayment: next,
        paymentStatus: "active",
      });
      batch.update(doc(db, "payments", p.id), {
        status: "approved",
        reviewedAt: serverTimestamp(),
        appliedNextPayment: next,
        previousLastPayment: currentLast,
        previousNextPayment: currentNext,
      });
      await batch.commit();

      setItems((prev) => prev.filter((x) => x.id !== p.id));
      onChanged?.();
      alert(`Listo. Su siguiente pago queda del 1 al 5 de ${monthName(next.toDate())}.`);
    } catch (e) {
      console.error(e);
      alert("No se pudo confirmar el pago");
    } finally {
      setBusyId(null);
    }
  };

  const reject = async (p: Payment) => {
    const reason = window.prompt(`¿Por qué no confirmas el pago de ${p.displayName}? (lo verá el alumno, puede ir vacío)`, "");
    if (reason === null) return;
    try {
      setBusyId(p.id);
      const batch = writeBatch(db);
      batch.update(doc(db, "payments", p.id), {
        status: "rejected",
        rejectReason: reason.trim(),
        reviewedAt: serverTimestamp(),
      });
      await batch.commit();
      setItems((prev) => prev.filter((x) => x.id !== p.id));
    } catch (e) {
      console.error(e);
      alert("No se pudo actualizar");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-5 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">💸 Pagos por confirmar</h2>
        {!loading && (
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              items.length ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
            }`}
          >
            {items.length ? `${items.length} pendiente${items.length === 1 ? "" : "s"}` : "Nada pendiente"}
          </span>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-gray-500">Cuando un alumno reporte su pago desde su portal, aparece aquí.</p>
      ) : (
        <ul className="divide-y">
          {items.map((p) => (
            <li key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
              <div>
                <p className="font-semibold">
                  {p.displayName} · <span className="text-green-700">${p.amount}</span>{" "}
                  <span className="text-xs font-normal text-gray-500 capitalize">({p.method})</span>
                </p>
                <p className="text-xs text-gray-500">
                  Pagó el {formatDate(fromDateKey(p.paidDate))}
                  {p.reference ? ` · ${p.reference}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  disabled={busyId === p.id}
                  onClick={() => approve(p)}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  Confirmar
                </button>
                <button
                  disabled={busyId === p.id}
                  onClick={() => reject(p)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  No llegó
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
