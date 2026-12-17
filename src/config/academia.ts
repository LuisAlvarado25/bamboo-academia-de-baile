// =====================================================
// CONFIGURACIÓN DE PAGOS, PLANES Y CLASES — BAMBOO
// Si cambian precios u horarios, se cambian aquí.
// =====================================================

export const PORTAL_URL = "academiabamboo.com/practica";

// WhatsApp de la academia (para "Quiero inscribirme" y pedir clase muestra)
export const ACADEMY_WHATSAPP = "4777210130";

// Clase muestra: código inicial (después se cambia desde el panel)
export const MUESTRA_DEFAULT_CODE = "BAMBOODICIEMBRE";
export const MUESTRA_ESTILOS = [
  { key: "salsa", label: "Salsa" },
  { key: "bachata", label: "Bachata" },
  { key: "cumbia", label: "Cumbia" },
] as const;

// ---------- Aviso del inicio (la etiqueta verde arriba del título) ----------
// Cámbialo aquí cuando tengas promo o fecha de inicio.
export const HERO_AVISO = {
  antes: "INSCRIPCIONES ABIERTAS —",
  destacado: "SALSA, BACHATA Y CUMBIA",
  despues: "DESDE CERO",
};

// ---------- Fechas de pago ----------
export const PAY_DAY_START = 1; // se paga del 1...
export const PAY_DAY_END = 5; // ...al 5. Desde el 6 = vencido
export const REMINDER_DAYS_BEFORE = 3; // aviso al alumno días antes del día 1

// ---------- Datos para transferencia ----------
export const PAYMENT_INFO = {
  beneficiario: "María Fernanda López López",
  cuenta: "4152314050272494",
  banco: "BBVA",
  whatsappComprobante: "4779142357",
};

// ---------- Planes ----------
export type PlanType = "individual" | "pareja";
export type PlanTier = "1" | "2" | "3" | "sabados";

export const PLAN_PRICES: Record<PlanType, Record<PlanTier, number>> = {
  individual: { "1": 360, "2": 500, "3": 620, sabados: 400 },
  pareja: { "1": 550, "2": 850, "3": 1100, sabados: 750 },
};

export const PLAN_TIER_LABEL: Record<PlanTier, string> = {
  "1": "1 clase por semana",
  "2": "2 clases por semana",
  "3": "3 clases por semana",
  sabados: "Sábados",
};

// Clases por semana que cubre cada plan (para el aviso de "se pasó")
export const PLAN_WEEKLY_LIMIT: Record<PlanTier, number> = {
  "1": 1,
  "2": 2,
  "3": 3,
  sabados: 1,
};

// Clase suelta (solo nivel 1 en adelante)
export const DROP_IN_PRICES: Record<PlanType, number> = {
  individual: 100,
  pareja: 160,
};

// ---------- Horario ----------
// ÚNICA fuente del horario: de aquí salen la página /horarios,
// el pase de lista y las clases de cada alumno.
// day: 1 = lunes ... 6 = sábado
// level: "0" = desde cero (no aplica clase suelta), "1"/"2" = con base
export interface ClassSlot {
  id: string;
  name: string;
  day: number;
  time: string; // "HH:MM" 24h
  level: "0" | "1" | "2";
  levelLabel: string; // lo que se muestra en la página
}

export const CLASSES: ClassSlot[] = [
  { id: "lun-salsa0", name: "Salsa Nivel 0", day: 1, time: "21:00", level: "0", levelLabel: "Principiante" },
  { id: "mar-bachata", name: "Bachata", day: 2, time: "21:00", level: "1", levelLabel: "Multinivel" },
  { id: "mie-salsa1", name: "Salsa Nivel 1", day: 3, time: "21:00", level: "1", levelLabel: "Intermedio" },
  { id: "jue-salsa0", name: "Salsa Nivel 0", day: 4, time: "21:00", level: "0", levelLabel: "Principiante" },
  { id: "vie-cumbia2", name: "Cumbia Nivel 2", day: 5, time: "20:00", level: "2", levelLabel: "Intermedio" },
  { id: "vie-salsa1", name: "Salsa Nivel 1", day: 5, time: "21:00", level: "1", levelLabel: "Intermedio" },
  { id: "sab-cumbia0", name: "Cumbia Nivel 0", day: 6, time: "17:00", level: "0", levelLabel: "Principiante" },
  { id: "sab-cumbia1", name: "Cumbia Nivel 1", day: 6, time: "18:00", level: "1", levelLabel: "Intermedio" },
];

/** "21:00" -> "9:00 PM" */
export const time12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
