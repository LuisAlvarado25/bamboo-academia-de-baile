import React, { useState } from "react";

import { User } from "../../types/User";
import { getPayState, monthName, waLink } from "../../lib/membership";
import { PAYMENT_INFO } from "../../config/academia";

interface Props {
  users: User[];
}

export default function Reminders({ users }: Props) {
  const [sent, setSent] = useState<Record<string, boolean>>({});

  const list = users
    .filter((u) => u.role !== "admin" && u.active)
    .map((u) => ({ u, ...getPayState(u.nextPayment) }))
    .filter((x) => x.state === "soon" || x.state === "open" || x.state === "late")
    .sort((a, b) => (a.state === "late" ? -1 : 0) - (b.state === "late" ? -1 : 0));

  // Tarjeta con espacios cada 4 dígitos: 4152 3140 5027 2494
  const card = PAYMENT_INFO.cuenta.replace(/(\d{4})(?=\d)/g, "$1 ");

  const message = () => {
    return (
      `Hola, ¿cómo estás? 😊 Te recuerdo que ya puedes hacer el pago de tu mensualidad.\n\n` +
      `Puedes hacerlo en clase o por transferencia:\n` +
      `${PAYMENT_INFO.banco} · ${card}\n` +
      `A nombre de ${PAYMENT_INFO.beneficiario}\n\n` +
      `Si transfieres, mándame tu comprobante por aquí. ¡Gracias! 💃`
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow p-5 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">🔔 Recordar pago</h2>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700">{list.length}</span>
      </div>

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">Nadie tiene pago próximo ni pendiente.</p>
      ) : (
        <ul className="divide-y">
          {list.map(({ u, state, due, daysLate }) => (
            <li key={u.id} className="py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold truncate">{u.displayName}</p>
                <p className={`text-xs ${state === "late" ? "text-red-600" : "text-yellow-700"}`}>
                  {state === "late"
                    ? `Vencido hace ${daysLate} día${daysLate === 1 ? "" : "s"}`
                    : state === "open"
                    ? "Le toca pagar (1 al 5)"
                    : `Paga del 1 al 5 de ${due ? monthName(due) : ""}`}
                </p>
              </div>
              {u.phone ? (
                <a
                  href={waLink(u.phone, message())}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setSent((s) => ({ ...s, [u.id]: true }))}
                  className={`shrink-0 px-3 py-2 rounded-lg text-sm font-semibold ${
                    sent[u.id] ? "bg-gray-100 text-gray-500" : "bg-[#25D366] text-white"
                  }`}
                >
                  {sent[u.id] ? "Enviado ✓" : "WhatsApp"}
                </a>
              ) : (
                <span className="text-xs text-gray-400 shrink-0">Sin teléfono</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
