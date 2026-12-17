import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

import {
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import {
  collection,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";


import { auth, db } from "../../firebase/firebase";


import Dashboard from "../PracticaEnCasa/Dashboard";
import PlaylistPlayer from "../PracticaEnCasa/PlaylistPlayer";
import Sidebar from "../PracticaEnCasa/Sidebar";
import Topbar from "../PracticaEnCasa/Topbar";
import AuthContainer from "../PracticaEnCasa/AuthContainer";

import AdminDashboard from "../Admin/AdminDashboard";
import { withRetry } from "../../lib/retry";
import MembershipPanel from "../PracticaEnCasa/MembershipPanel";

import { Playlist } from "../../data/playlists";



interface CurrentUser {
  displayName: string;
  email: string;
  role: string;
}



export const PracticaEnCasaSection: React.FC = () => {

  const [userRole, setUserRole] =
    useState<"admin" | "student" | null>(null);

  const [currentUser, setCurrentUser] =
    useState<CurrentUser | null>(null);

  const [isAuthenticated, setIsAuthenticated] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(true);

  const [activePlaylist, setActivePlaylist] =
    useState<Playlist | null>(null);

  const [playlists, setPlaylists] =
    useState<Playlist[]>([]);

  // 👇 NUEVO: guardamos el uid explícitamente en vez de depender de
  // auth.currentUser en otro efecto (esto es lo que causaba el bug en iOS)
  const [uid, setUid] = useState<string | null>(null);

  // Mensaje para la pantalla de login (cuenta pendiente, inactiva, etc.)
  const [authNotice, setAuthNotice] = useState("");

  // Estado de carga de los cursos (para no dejar la pantalla vacía en iPhone)
  const [coursesStatus, setCoursesStatus] =
    useState<"loading" | "ok" | "error">("loading");
  const [coursesReload, setCoursesReload] = useState(0);



  // =====================================
  // AUTENTICACION + USUARIO
  // =====================================

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {

        if (!user) {
          setIsAuthenticated(false);
          setUserRole(null);
          setCurrentUser(null);
          setUid(null);
          setIsLoading(false);
          return;
        }

        // Primero revisamos la cuenta; SOLO después lo dejamos entrar.
        // (Antes entraba y lo sacaban, y se perdía el mensaje de "pendiente").
        try {

          // Recién registrado: su documento puede tardar un momento en existir
          let userSnap = await withRetry(() => getDoc(doc(db, "users", user.uid)));
          for (let i = 0; i < 6 && !userSnap.exists(); i++) {
            await new Promise((r) => setTimeout(r, 500));
            userSnap = await withRetry(() => getDoc(doc(db, "users", user.uid)));
          }

          if (!userSnap.exists()) {
            setAuthNotice("No encontramos tu información. Escríbele a Bamboo.");
            await signOut(auth);
            return;
          }

          const data = userSnap.data();
          const isAdmin = data.role === "admin";

          if (!isAdmin && data.archived) {
            setAuthNotice("Tu cuenta está inactiva. Escríbele a Bamboo para reactivarla.");
            await signOut(auth);
            return;
          }

          if (!isAdmin && !data.active) {
            setAuthNotice(
              "Tu cuenta está pendiente de aprobación. En cuanto el profe la active vas a poder entrar."
            );
            await signOut(auth);
            return;
          }

          setAuthNotice("");
          setUid(user.uid);

          setCurrentUser({
            displayName:
              data.displayName ||
              `${data.firstName || ""} ${data.lastName || ""}`.trim() ||
              "Alumno",
            email: data.email || user.email || "",
            role: data.role || "student",
          });

          setUserRole(isAdmin ? "admin" : "student");
          setIsAuthenticated(true);

        } catch (error) {
          console.error("Error obteniendo usuario", error);
          setAuthNotice("No pudimos revisar tu cuenta. Intenta de nuevo.");
          await signOut(auth);
        } finally {
          setIsLoading(false);
        }

      }
    );

    return () => unsubscribe();

  }, []);



  // =====================================
  // CARGAR CURSOS ASIGNADOS
  // =====================================

  useEffect(() => {

    const fetchCourses = async () => {

        // 👇 CAMBIO CLAVE: ya no leemos auth.currentUser aquí.
        // Usamos el uid que guardamos en estado desde onAuthStateChanged.
        // Esto evita la condición de carrera en iOS/Safari donde
        // auth.currentUser todavía no estaba "asentado" en el momento
        // en que este efecto se ejecutaba.
        if (!uid) return [];

        const userSnap = await getDoc(
          doc(db, "users", uid)
        );

        if (!userSnap.exists()) throw new Error("usuario no encontrado");

        const userData = userSnap.data();

        const assignedCourses = userData.courses || {};

        const playlistsSnap = await getDocs(
          collection(db, "playlists")
        );

        const courses = await Promise.all(

          playlistsSnap.docs
            .filter(
              playlistDoc =>
                assignedCourses[playlistDoc.id] === true
            )
            .map(
              async (playlistDoc) => {

                const data = playlistDoc.data();

                const lessonsSnap = await getDocs(
                  collection(
                    db,
                    "playlists",
                    playlistDoc.id,
                    "lessons"
                  )
                );

                const lessons = lessonsSnap.docs.map(
                  lessonDoc => {

                    const lesson = lessonDoc.data();

                    return {
                      id: lessonDoc.id,
                      title: lesson.title || "",
                      videoId: lesson.videoId || "",
                      duration: lesson.duration || "",
                    };

                  }
                );

                return {
                  id: playlistDoc.id,
                  title: data.title || "",
                  description: data.description || "",
                  thumbnail: data.thumbnail || "",
                  playlistId: data.playlistId || "",
                  duration: data.duration || "",
                  lessonsCount: lessons.length,
                  lessons,
                };

              }
            )
        );

        return courses;

    };

    const loadCourses = async () => {
      setCoursesStatus("loading");
      try {
        const courses = await withRetry(fetchCourses);
        setPlaylists(courses);
        setCoursesStatus("ok");
      } catch (error) {
        console.error("Error cargando cursos:", error);
        setCoursesStatus("error");
      }
    };

    if (
      isAuthenticated &&
      userRole === "student" &&
      uid // 👈 NUEVO: solo intentamos cargar si ya tenemos uid confirmado
    ) {
      loadCourses();
    }

  }, [
    isAuthenticated,
    userRole,
    uid, // 👈 NUEVO: dependencia agregada
    coursesReload,
  ]);



  // =====================================
  // FIX BFCACHE SAFARI/iOS
  // =====================================
  // Cuando el usuario cambia de app y vuelve, Safari a veces restaura
  // la página desde el back-forward cache sin re-ejecutar el JS,
  // dejando el estado "congelado". Forzamos un reload en ese caso.
  useEffect(() => {

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        window.location.reload();
      }
    };

    window.addEventListener("pageshow", handlePageShow);

    return () =>
      window.removeEventListener("pageshow", handlePageShow);

  }, []);



  // =====================================
  // LOGIN
  // =====================================

  const handleLoginSuccess = () => {
    // La entrada la decide onAuthStateChanged después de revisar la cuenta
  };



  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = async () => {

    try {

      await signOut(auth);

      setActivePlaylist(null);
      setUserRole(null);
      setCurrentUser(null);
      setPlaylists([]);
      setUid(null); // 👈 NUEVO

    } catch (error) {
      console.error(
        "Error cerrando sesión",
        error
      );
    }

  };



  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        Cargando...
      </div>
    );
  }



  return (
    <div className="w-full" id="student-lms-portal-root">

      <AnimatePresence mode="wait">

        {
          !isAuthenticated ? (

            <motion.div
              key="auth"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <AuthContainer
                onLoginSuccess={handleLoginSuccess}
                notice={authNotice}
              />
            </motion.div>

          ) : userRole === "admin" ? (

            <AdminDashboard />

          ) : (

            <motion.div
              key="student"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 max-w-7xl mx-auto"
            >

              <aside className="hidden lg:block lg:col-span-3">
                <Sidebar
                  playlists={playlists}
                  activePlaylist={activePlaylist}
                  onSelectPlaylist={setActivePlaylist}
                  onLogout={handleLogout}
                />
              </aside>

              <main className="lg:col-span-9 space-y-8">

                <Topbar
                  currentUser={currentUser}
                  activePlaylist={activePlaylist}
                  onBack={() => setActivePlaylist(null)}
                  onLogout={handleLogout}
                />

                {
                  activePlaylist ? (
                    <PlaylistPlayer
                      playlist={activePlaylist}
                      onBack={() => setActivePlaylist(null)}
                    />
                  ) : (
                    <>
                      {/* MENSUALIDAD, ASISTENCIA Y AVISOS */}
                      {uid && (
                        <MembershipPanel
                          uid={uid}
                          displayName={currentUser?.displayName || "Alumno"}
                        />
                      )}

                      <Dashboard
                        playlists={playlists}
                        onSelectPlaylist={setActivePlaylist}
                        status={coursesStatus}
                        onRetry={() => setCoursesReload((n) => n + 1)}
                      />
                    </>
                  )
                }

              </main>

            </motion.div>

          )
        }

      </AnimatePresence>

    </div>
  );

};

export default PracticaEnCasaSection;
