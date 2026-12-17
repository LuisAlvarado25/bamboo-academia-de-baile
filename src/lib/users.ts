import { User } from "../types/User";
import { getPayState } from "./membership";

/** Documento de Firestore -> User con valores por defecto */
export const toUser = (id: string, data: any): User => ({
  id,
  displayName: data.displayName || `${data.firstName || ""} ${data.lastName || ""}`.trim() || "Sin nombre",
  firstName: data.firstName || "",
  lastName: data.lastName || "",
  email: data.email || "",
  phone: data.phone || "",
  birthdate: data.birthdate || "",
  role: data.role || "student",
  active: data.active ?? false,
  courses: data.courses || {},
  paymentAmount: data.paymentAmount ?? 0,
  paymentType: data.paymentType || "monthly",
  lastPayment: data.lastPayment || null,
  nextPayment: data.nextPayment || null,
  paymentStatus: data.paymentStatus || "pending",
  inscriptionDate: data.inscriptionDate || null,
  plan: data.plan || null,
  classes: data.classes || [],
  archived: data.archived ?? false,
  noAccount: data.noAccount ?? false,
});

export type StatusKey = "archived" | "approval" | "late" | "open" | "soon" | "ok" | "none";

export const studentStatus = (u: User): { key: StatusKey; label: string; cls: string } => {
  if (u.archived) return { key: "archived", label: "Archivado", cls: "bg-gray-100 text-gray-500" };
  if (!u.active && !u.noAccount) return { key: "approval", label: "Por aprobar", cls: "bg-blue-100 text-blue-700" };
  const { state, daysLate } = getPayState(u.nextPayment);
  switch (state) {
    case "late":
      return { key: "late", label: `Vencido ${daysLate} d`, cls: "bg-red-100 text-red-700" };
    case "open":
      return { key: "open", label: "Le toca pagar", cls: "bg-yellow-100 text-yellow-800" };
    case "soon":
      return { key: "soon", label: "Paga pronto", cls: "bg-yellow-50 text-yellow-700" };
    case "ok":
      return { key: "ok", label: "Al corriente", cls: "bg-green-100 text-green-700" };
    default:
      return { key: "none", label: "Sin pagos", cls: "bg-gray-100 text-gray-600" };
  }
};
