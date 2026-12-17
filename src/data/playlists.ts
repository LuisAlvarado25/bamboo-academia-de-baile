import salsaImg from "../assets/images/curso_salsa.webp";
import bachataImg from "../assets/images/curso_bachata.webp";
import cumbiaImg from "../assets/images/curso_cumbia.webp";

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  role: 'Alumno' | 'Admin';
}

export const USERS: User[] = [
  {
    id: 1,
    name: "Alumno Demo",
    email: "alumno@bamboo.com",
    password: "123456",
    role: "Alumno"
  },
  {
    id: 2,
    name: "Salsa1",
    email: "salsa1@bamboo.com",
    password: "salsa2607151",
    role: "Admin"
  },
   {
    id: 2,
    name: "Cumbia1",
    email: "cumbia1@bamboo.com",
    password: "cumbia1",
    role: "Admin"
  }
];

export interface Lesson {
  id: string;
  title: string;
  videoId: string;
  duration: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  playlistId: string;
  duration?: string; // Optional: prep for future expansion
  lessonsCount?: number; // Optional: prep for future expansion
  lessons: Lesson[];
}

export const PLAYLISTS: Playlist[] = [
  {
    id: "salsa",
    title: "Salsa",
    description: "Aprende a bailar Salsa",
    thumbnail: salsaImg,
    playlistId: "PLGFYgPcY0xsQ", // A clean, instructional salsa playlist
    duration: "60 mins",
    lessonsCount: 6,
    lessons: [
      { id: "s-1", title: "Paso Básico de Salsa (8 Tiempos)", videoId: "bO9bIn3-G7U", duration: "08:45" },
      { id: "s-2", title: "Paso Lateral y Cruzado con Sabor", videoId: "bYg2_N-S3mI", duration: "10:12" },
      { id: "s-3", title: "Giros de Salsa: Vuelta de Derecha", videoId: "uKq1Qe4pExo", duration: "12:30" },
      { id: "s-4", title: "Coordinación de Brazos y Conexión", videoId: "Qp60f60mO_s", duration: "14:15" },
      { id: "s-5", title: "Disociación Corporal y Estilo", videoId: "X_6m9WbH1uM", duration: "09:50" },
      { id: "s-6", title: "Rutina Completa para Practicar", videoId: "R_8pWk996_s", duration: "07:30" }
    ]
  },
  {
    id: "bachata",
    title: "Bachata",
    description: "Aprende a bailar bachata",
    thumbnail: bachataImg,
    playlistId: "PLfRDNgRyfjn0", // Bachata playlist
    duration: "60 mins",
    lessonsCount: 5,
    lessons: [
      { id: "b-1", title: "Paso Básico Lateral y de Cadera", videoId: "pX8x4Ff_F9k", duration: "09:15" },
      { id: "b-2", title: "Onda Corporal y Disociación", videoId: "F6K9-O14O0g", duration: "08:20" },
      { id: "b-3", title: "Giros y Figuras de Bachata", videoId: "N1Y-8XmP8tI", duration: "11:45" },
      { id: "b-4", title: "Bachata Sensual: Conexión Básica", videoId: "V6T-O1uL9cI", duration: "10:30" },
      { id: "b-5", title: "Bachata Dominicana: Juego de Pies", videoId: "X9m-9W8tP1s", duration: "12:10" }
    ]
  },
  {
    id: "cumbia",
    title: "Cumbia",
    description: "Aprende a bailar cumbia",
    thumbnail: cumbiaImg,
    playlistId: "PLIEsPXfo12bc", // Cumbia playlist
    duration: "60 mins",
    lessonsCount: 5,
    lessons: [
      { id: "c-1", title: "Paso Básico de Cumbia Mexicana", videoId: "N1C-Hw8pExU", duration: "07:45" },
      { id: "c-2", title: "Paso Cruzado y Giros Dinámicos", videoId: "X_6m9WbH1uM", duration: "09:12" },
      { id: "c-3", title: "Cumbia en Pareja: Vueltas Básicas", videoId: "Qp60f60mO_s", duration: "11:30" },
      { id: "c-4", title: "Coordinación y Compás Alegre", videoId: "bO9bIn3-G7U", duration: "10:15" },
      { id: "c-5", title: "Rutina de Cumbia de Alta Calidad", videoId: "bYg2_N-S3mI", duration: "08:50" }
    ]
  }
];
