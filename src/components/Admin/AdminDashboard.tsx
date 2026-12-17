import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { CalendarCheck, Users, Wallet, Megaphone, LogOut } from "lucide-react";

import { db, auth } from "../../firebase/firebase";
import { User } from "../../types/User";
import { toUser } from "../../lib/users";

import StudentManager from "./StudentManager";
import StudentList from "./StudentList";
import RollCall from "./RollCall";
import PendingPayments from "./PendingPayments";
import Reminders from "./Reminders";
import MonthSummary from "./MonthSummary";
import AnnouncementEditor from "./AnnouncementEditor";
import { BirthdayAlerts, BirthdaysMonth } from "./Birthdays";
import ClaseMuestra from "./ClaseMuestra";
import Prospectos from "./Prospectos";

type Tab = "hoy" | "alumnos" | "pagos" | "avisos";

const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: "hoy", label: "Hoy", icon: CalendarCheck },
  { key: "alumnos", label: "Alumnos", icon: Users },
  { key: "pagos", label: "Pagos", icon: Wallet },
  { key: "avisos", label: "Avisos", icon: Megaphone },
];

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("hoy");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openWhenLoaded, setOpenWhenLoaded] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getDocs(collection(db, "users"))
      .then((snap) => setUsers(snap.docs.map((d) => toUser(d.id, d.data()))))
      .catch((e) => console.error("Error cargando alumnos", e))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  // Abrir la ficha de un alumno recién creado
  useEffect(() => {
    if (openWhenLoaded && users.some((u) => u.id === openWhenLoaded)) {
      setSelectedId(openWhenLoaded);
      setOpenWhenLoaded(null);
    }
  }, [users, openWhenLoaded]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.location.reload();
    } catch (e) {
      console.error("Error cerrando sesión", e);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center p-16 text-gray-600">Cargando...</div>;
  }

  const activeUsers = users.filter((u) => !u.archived);
  const toApprove = users.filter((u) => u.role !== "admin" && !u.archived && !u.active && !u.noAccount).length;

  const selected = selectedId ? users.find((u) => u.id === selectedId) : null;
  if (selected) {
    return (
      <StudentManager
        key={selected.id + reloadKey}
        user={selected}
        allUsers={users}
        onChanged={reload}
        onBack={() => {
          setSelectedId(null);
          reload();
        }}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 text-negro">
      {/* ENCABEZADO */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-calido">Panel Bamboo</h1>
          <p className="text-gray-400 text-sm">
            {activeUsers.filter((u) => u.role !== "admin").length} alumnos activos
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-semibold"
        >
          <LogOut className="w-4 h-4" /> Salir
        </button>
      </div>

      {/* PESTAÑAS */}
      <div className="sticky top-20 z-30 bg-calido rounded-2xl p-1.5 grid grid-cols-4 gap-1 mb-6 shadow">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
              tab === key ? "bg-bamboo text-white" : "text-gray-600 hover:bg-white"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
            {key === "alumnos" && toApprove > 0 && (
              <span className="absolute top-1 right-1 sm:static bg-blue-600 text-white text-[10px] rounded-full px-1.5">
                {toApprove}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* CONTENIDO */}
      {tab === "hoy" && (
        <div className="space-y-6">
          <BirthdayAlerts users={activeUsers} />
          <RollCall users={activeUsers} />
          <PendingPayments onChanged={reload} />
        </div>
      )}

      {tab === "alumnos" && (
        <StudentList
          users={users}
          onOpen={(u) => setSelectedId(u.id)}
          onCreated={(id) => {
            setOpenWhenLoaded(id);
            reload();
          }}
        />
      )}

      {tab === "pagos" && (
        <div className="space-y-6">
          <Reminders users={activeUsers} />
          <MonthSummary key={reloadKey} />
        </div>
      )}

      {tab === "avisos" && (
        <div className="space-y-6">
          <Prospectos />
          <div className="grid lg:grid-cols-2 gap-6">
            <ClaseMuestra />
            <div className="space-y-6">
              <AnnouncementEditor />
              <BirthdaysMonth users={activeUsers} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
