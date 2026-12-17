import React, { useState } from "react";

import { User } from "../../types/User";
import { formatDate, lastClassDayOfMonth, monthKey, nextBirthday, waLink } from "../../lib/membership";

const MESSAGE =
  "¡Muchas felicidades! 🎉 Que tengas un día increíble y lo celebres bailando. Un abrazo de parte de toda la familia Bamboo 💃🕺";

/** Mes (1-12) y día de la fecha "YYYY-MM-DD" */
const parseBirth = (b?: string) => {
  if (!b || !/^\d{4}-\d{2}-\d{2}/.test(b)) return null;
  const [y, m, d] = b.slice(0, 10).split("-").map(Number);
  return { y, m, d };
};

const birthdaysInMonth = (users: User[], year: number, month0: number) =>
  users
    .filter((u) => u.role !== "admin")
    .map((u) => ({ u, b: parseBirth(u.birthdate) }))
    .filter((x) => x.b && x.b.m === month0 + 1)
    .map((x) => ({ u: x.u, day: x.b!.d, age: year - x.b!.y }))
    .sort((a, b) => a.day - b.day);

const firstName = (u: User) => (u.firstName || u.displayName || "").split(" ")[0];

// =====================================================
// HOY: cumpleaños de hoy + aviso de inicio de mes (del 1 al 7)
// =====================================================

export function BirthdayAlerts({ users }: { users: User[] }) {
  const now = new Date();
  const today = users
    .filter((u) => u.role !== "admin")
    .map((u) => ({ u, b: nextBirthday(u.birthdate) }))
    .filter((x) => x.b && x.b.days === 0);

  const showMonth = now.getDate() <= 7;
  const month = birthdaysInMonth(users, now.getFullYear(), now.getMonth());
  const last = lastClassDayOfMonth(now.getFullYear(), now.getMonth());

  if (!today.length && !(showMonth && month.length)) return null;

  return (
    <div className="space-y-3">
      {today.map(({ u, b }) => (
        <div key={u.id} className="bg-pink-50 border border-pink-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <p className="font-semibold text-pink-800">
            🎉 Hoy cumple {b!.age} {u.displayName}
          </p>
          {u.phone && (
            <a
              href={waLink(u.phone, MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 px-3 py-2 rounded-lg text-sm font-semibold bg-[#25D366] text-white"
            >
              Felicitar
            </a>
          )}
        </div>
      ))}

      {showMonth && month.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
          <p className="font-semibold text-yellow-900">
            🎂 Este mes cumplen {month.length}:{" "}
            {month.map((x) => `${firstName(x.u)} (${x.day})`).join(", ")}
          </p>
          {last && (
            <p className="text-sm text-yellow-800 mt-1">
              Último día de clase del mes:{" "}
              <strong>{formatDate(last.date, { weekday: "long", day: "numeric", month: "long" })}</strong> (
              {last.classes.map((c) => `${c.name} ${c.time}`).join(", ")})
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// =====================================================
// AVISOS: cumpleaños por mes
// =====================================================

export function BirthdaysMonth({ users }: { users: User[] }) {
  const [month, setMonth] = useState(monthKey());
  const [y, m] = month.split("-").map(Number);
  const list = birthdaysInMonth(users, y, m - 1);
  const last = lastClassDayOfMonth(y, m - 1);
  const todayKey = new Date();

  return (
    <div className="bg-white rounded-2xl shadow p-5 md:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold">🎂 Cumpleaños del mes</h2>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="border rounded-xl p-2 text-sm" />
      </div>

      {last && (
        <p className="text-sm bg-yellow-50 text-yellow-900 rounded-xl p-3 mb-4">
          🍰 Último día de clase:{" "}
          <strong>{formatDate(last.date, { weekday: "long", day: "numeric", month: "long" })}</strong>
        </p>
      )}

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">Nadie cumple años este mes (o no tienen fecha registrada).</p>
      ) : (
        <ul className="divide-y">
          {list.map(({ u, day, age }) => {
            const isToday = todayKey.getMonth() === m - 1 && todayKey.getFullYear() === y && todayKey.getDate() === day;
            return (
              <li key={u.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 shrink-0 rounded-xl bg-pink-50 text-pink-700 font-bold flex items-center justify-center">
                    {day}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{u.displayName}</p>
                    <p className="text-xs text-gray-500">{isToday ? "¡Hoy! " : ""}Cumple {age}</p>
                  </div>
                </div>
                {isToday && u.phone && (
                  <a
                    href={waLink(u.phone, MESSAGE)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 px-3 py-2 rounded-lg text-sm font-semibold bg-[#25D366] text-white"
                  >
                    Felicitar
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
