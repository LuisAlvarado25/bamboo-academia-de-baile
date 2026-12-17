import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCPz0LkEl6YdTt0RGRdsDSPvx6-Lt1OE84",
  authDomain: "bamboo-online-cc96e.firebaseapp.com",
  projectId: "bamboo-online-cc96e",
  storageBucket: "bamboo-online-cc96e.firebasestorage.app",
  messagingSenderId: "742242681779",
  appId: "1:742242681779:web:06e5b21d4fcf0722e301c6",
};

const app = initializeApp(firebaseConfig);

// Authentication
export const auth = getAuth(app);

// Firestore
// En iPhone/Safari la conexión en tiempo real de Firestore a veces no
// arranca a la primera (las listas salían vacías hasta refrescar).
// Ahí usamos "long polling", que es más estable en Safari.
const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
const isAppleSafari =
  /iPad|iPhone|iPod/.test(ua) ||
  (/Safari/.test(ua) && !/Chrome|CriOS|Chromium|Android|Edg/.test(ua));

export const db = initializeFirestore(app, isAppleSafari
  ? { experimentalForceLongPolling: true }
  : { experimentalAutoDetectLongPolling: true });

// Firebase App
export default app;