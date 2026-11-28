import { initializeApp, type FirebaseApp } from "firebase/app";

/**
 * Firebase web config is NOT a secret (it identifies the project), but we still
 * load it from Vite env vars so the repo ships with placeholders only.
 * Copy .env.example to .env.local and fill in your own Spark-plan project.
 */
export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  messagingSenderId?: string;
  storageBucket?: string;
}

export function loadFirebaseConfig(): FirebaseWebConfig | null {
  const cfg: FirebaseWebConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "",
    appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "",
  };
  if (!cfg.apiKey || !cfg.projectId || !cfg.appId) return null;
  return cfg;
}

let cached: FirebaseApp | null = null;
export function getFirebaseApp(): FirebaseApp | null {
  if (cached) return cached;
  const cfg = loadFirebaseConfig();
  if (!cfg) return null;
  cached = initializeApp(cfg);
  return cached;
}
