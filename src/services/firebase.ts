import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Leemos las credenciales desde las variables de entorno (.env) para no escribirlas en el código.
const firebaseConfig: FirebaseOptions = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const missingKeys = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key)

if (missingKeys.length > 0) {
  throw new Error(
    `Faltan variables de entorno de Firebase (${missingKeys.join(', ')}). Revisá tu archivo .env.`,
  )
}

// 1. Conexión principal con el proyecto de Firebase (evita duplicarla si ya existe).
export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)

// 2. Servicio de Authentication: maneja el registro, inicio y cierre de sesión.
export const auth = getAuth(firebaseApp)

// 3. Servicio de Firestore: maneja la base de datos donde se guardan las tareas.
export const db = getFirestore(firebaseApp)
