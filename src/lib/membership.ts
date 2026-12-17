import { Timestamp } from "firebase/firestore";
import {
  CLASSES,
  DAY_NAMES,
  PAY_DAY_END,
  PAY_DAY_START,
  PLAN_PRICES,
  PLAN_TIER_LABEL,
  PLAN_WEEKLY_LIMIT,
  REMINDER_DAYS_BEFORE,
  PlanTier,
  PlanType,
} from "../config/academia";

// =====================================================
// FECHAS
// =====================================================

export const toDate = (value: any): Date | null => {
  if (!value) return null;
  try {
    const d = value.toDate ? value.toDate() : new Date(value);
    return isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
};

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" en hora local */
export const dateKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** "YYYY-MM" en hora local */
export const monthKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

/** "YYYY-MM-DD" -> Date a mediodía local */
export const fromDateKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
};

const startOfDay = (d: Date) => {
  const n = new Date(d);
  n.setHours(0, 0, 0, 0);
  return n;
};

export const formatDate = (value: any, opts?: Intl.DateTimeFormatOptions) => {
  const d = toDate(value);
  if (!d) return "Sin fecha";
  return d.toLocaleDateString("es-MX", opts || { day: "numeric", month: "long", year: "numeric" });
};

export const monthName = (d: Date) => d.toLocaleDateString("es-MX", { month: "long" });

/** Lunes y domingo de la semana de la fecha, como "YYYY-MM-DD" */
export const weekRange = (d: Date = new Date()) => {
  const monday = new Date(d);
  const dow = monday.getDay() === 0 ? 7 : monday.getDay();
  monday.setDate(monday.getDate() - (dow - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { from: dateKey(monday), to: dateKey(sunday) };
};

// =====================================================
// PLANES Y MONTOS
// =====================================================

export interface StudentPlan {
  type: PlanType;
  tier: PlanTier;
}

export const planAmount = (plan: StudentPlan | null | undefined, fallback = 0) =>
  plan && PLAN_PRICES[plan.type]?.[plan.tier] !== undefined
    ? PLAN_PRICES[plan.type][plan.tier]
    : fallback;

export const planLabel = (plan: StudentPlan | null | undefined) =>
  plan
    ? `${plan.type === "pareja" ? "Pareja" : "Individual"} · ${PLAN_TIER_LABEL[plan.tier]}`
    : "Sin plan asignado";

// =====================================================
// FECHA DE PAGO (todos del 1 al 5)
// nextPayment guarda el día límite (el 5) del mes que se debe.
// =====================================================

const dueDateOf = (monthIndex: number) =>
  new Date(Math.floor(monthIndex / 12), monthIndex % 12, PAY_DAY_END, 12, 0, 0);

const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

/**
 * Siguiente límite de pago al registrar/aprobar una mensualidad.
 * - Si ya tenía mes pendiente (o pagó por adelantado), se avanza un mes.
 * - Si es nuevo o regresa después de 2+ meses, cubre el mes en que pagó
 *   y su siguiente pago es del 1 al 5 del mes siguiente.
 * - forMonth ("YYYY-MM"): mes que cubre este pago, cuando se sabe
 *   (ej. entró a fin de mes sin clases restantes y pagó el mes siguiente).
 */
export const computeNextDue = (currentNext: any, paid: Date, forMonth?: string | null): Timestamp => {
  if (forMonth && /^\d{4}-\d{2}$/.test(forMonth)) {
    const [y, m] = forMonth.split("-").map(Number);
    return Timestamp.fromDate(dueDateOf(y * 12 + (m - 1) + 1));
  }
  const cur = toDate(currentNext);
  const paidIdx = monthIndex(paid);
  let base = paidIdx;
  if (cur) {
    const curIdx = monthIndex(cur);
    if (curIdx >= paidIdx - 1) base = curIdx;
  }
  return Timestamp.fromDate(dueDateOf(base + 1));
};

export type PayState = "none" | "ok" | "soon" | "open" | "late";

export const getPayState = (
  nextPayment: any
): { state: PayState; due: Date | null; daysLate: number } => {
  const due = toDate(nextPayment);
  if (!due) return { state: "none", due: null, daysLate: 0 };

  const today = startOfDay(new Date());
  const dueDay = startOfDay(due);
  const open = new Date(due.getFullYear(), due.getMonth(), PAY_DAY_START);
  const remindFrom = new Date(open);
  remindFrom.setDate(open.getDate() - REMINDER_DAYS_BEFORE);

  if (today > dueDay) {
    return { state: "late", due, daysLate: Math.round((today.getTime() - dueDay.getTime()) / 86400000) };
  }
  if (today >= open) return { state: "open", due, daysLate: 0 };
  if (today >= remindFrom) return { state: "soon", due, daysLate: 0 };
  return { state: "ok", due, daysLate: 0 };
};

// =====================================================
// CLASES Y ASISTENCIA
// =====================================================

export const classById = (id: string) => CLASSES.find((c) => c.id === id);

export const classLabel = (id: string) => {
  const c = classById(id);
  return c ? `${c.name} · ${DAY_NAMES[c.day].slice(0, 3)} ${c.time}` : id;
};

export const classesOnDate = (d: Date) => CLASSES.filter((c) => c.day === d.getDay());

export const attendanceDocId = (uid: string, date: string, classId: string) =>
  `${uid}_${date}_${classId}`;

// =====================================================
// WHATSAPP
// =====================================================

export const waLink = (phone: string, text: string) => {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.length === 10) digits = "52" + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

// =====================================================
// LISTA DE PLANES (para el selector del admin)
// =====================================================

export const PLAN_OPTIONS: { key: string; plan: StudentPlan; label: string; price: number }[] = (
  ["individual", "pareja"] as PlanType[]
).flatMap((type) =>
  (Object.keys(PLAN_TIER_LABEL) as PlanTier[]).map((tier) => ({
    key: `${type}-${tier}`,
    plan: { type, tier },
    price: PLAN_PRICES[type][tier],
    label: `${type === "pareja" ? "Pareja" : "Individual"} · ${PLAN_TIER_LABEL[tier]} · $${PLAN_PRICES[type][tier].toLocaleString("es-MX")}`,
  }))
);

export const planKey = (plan: StudentPlan | null | undefined) => (plan ? `${plan.type}-${plan.tier}` : "");

/** Para alumnos que aún no tienen plan: lo adivina por el monto que pagan */
export const guessPlan = (amount: number | undefined | null): StudentPlan | null => {
  const matches = PLAN_OPTIONS.filter((o) => o.price === amount);
  return matches.length === 1 ? matches[0].plan : null;
};

// =====================================================
// CUMPLEAÑOS
// =====================================================

/** Días que faltan para su próximo cumpleaños (0 = hoy) y cuántos cumple */
export const nextBirthday = (birthdate: string | undefined | null) => {
  if (!birthdate || !/^\d{4}-\d{2}-\d{2}/.test(birthdate)) return null;
  const [y, m, d] = birthdate.slice(0, 10).split("-").map(Number);
  const today = startOfDay(new Date());
  const at = (year: number) => {
    // 29 de febrero en año no bisiesto -> 28
    const last = new Date(year, m, 0).getDate();
    return new Date(year, m - 1, Math.min(d, last));
  };
  let next = at(today.getFullYear());
  if (next < today) next = at(today.getFullYear() + 1);
  const days = Math.round((next.getTime() - today.getTime()) / 86400000);
  return { date: next, days, age: next.getFullYear() - y };
};


// =====================================================
// PROPORCIONAL POR CLASES (primer pago, entre el día que entre)
// Precio por clase = mensualidad ÷ (clases por semana × 4)
// Proporcional = clases que le quedan en el mes × precio por clase
// =====================================================

/** Clases de su horario que quedan en el mes, contando desde `from` (incluido) */
export const remainingClassesInMonth = (classIds: string[], from: Date) => {
  const mine = CLASSES.filter((c) => classIds.includes(c.id));
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
  const month = d.getMonth();
  let count = 0;
  while (d.getMonth() === month) {
    count += mine.filter((c) => c.day === d.getDay()).length;
    d.setDate(d.getDate() + 1);
  }
  return count;
};

export interface FirstPayment {
  amount: number;
  full: number;
  /** null = no se pudo calcular (sin plan o sin clases asignadas) */
  classes: number | null;
  perClass: number;
  /** "YYYY-MM" si ya no le quedan clases este mes y el pago cubre el siguiente */
  forMonth: string | null;
  note: string;
}

export const firstPaymentAmount = (
  plan: StudentPlan | null | undefined,
  full: number,
  classIds: string[] | undefined,
  date: Date = new Date()
): FirstPayment => {
  if (!plan || !classIds || classIds.length === 0) {
    return {
      amount: full,
      full,
      classes: null,
      perClass: 0,
      forMonth: null,
      note: "Asígnale plan y clases para calcular el proporcional",
    };
  }
  const perClass = full / (PLAN_WEEKLY_LIMIT[plan.tier] * 4);
  const n = remainingClassesInMonth(classIds, date);
  if (n === 0) {
    const next = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    return {
      amount: full,
      full,
      classes: 0,
      perClass,
      forMonth: monthKey(next),
      note: `Ya no le quedan clases este mes: paga ${monthName(next)} completo`,
    };
  }
  const amount = Math.min(full, Math.max(10, Math.round((n * perClass) / 10) * 10));
  return {
    amount,
    full,
    classes: n,
    perClass,
    forMonth: null,
    note:
      amount === full
        ? `Le quedan ${n} clases este mes: paga completo`
        : `Proporcional: ${n} clase${n === 1 ? "" : "s"} × $${perClass.toFixed(2)}`,
  };
};

// =====================================================
// FIN DE MES (para el pastel de cumpleaños)
// =====================================================

/** Último día del mes con clase según el horario */
export const lastClassDayOfMonth = (year: number, month: number) => {
  const d = new Date(year, month + 1, 0, 12);
  while (d.getMonth() === month) {
    const cls = CLASSES.filter((c) => c.day === d.getDay());
    if (cls.length) return { date: new Date(d), classes: cls };
    d.setDate(d.getDate() - 1);
  }
  return null;
};


// =====================================================
// YOUTUBE (clase muestra)
// =====================================================

/** Saca el ID de un link de YouTube (watch, youtu.be, shorts, embed) o regresa el ID si ya lo es */
export const youtubeId = (input: string) => {
  const s = (input || "").trim();
  if (!s) return "";
  const m = s.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : "";
};

export const normalizeCode = (c: string) => (c || "").toUpperCase().replace(/\s+/g, "");
