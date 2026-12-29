// Firebase loads LAZILY, off the first paint.

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Required Firebase configuration (env var name per config key).
const requiredConfig = [
  { key: "apiKey", envVar: "VITE_FIREBASE_API_KEY" },
  { key: "authDomain", envVar: "VITE_FIREBASE_AUTH_DOMAIN" },
  { key: "projectId", envVar: "VITE_FIREBASE_PROJECT_ID" },
  { key: "appId", envVar: "VITE_FIREBASE_APP_ID" },
];

export const missingFirebaseConfig = requiredConfig
  .filter(({ key }) => !firebaseConfig[key])
  .map(({ envVar }) => envVar);

export const firebaseConfigError =
  missingFirebaseConfig.length > 0
    ? `Missing Firebase configuration: ${missingFirebaseConfig.join(", ")}. ` +
      "Set the VITE_FIREBASE_* environment variables in Vercel and redeploy."
    : null;

// Cached promise for the one-time SDK load. The first caller (the session listener effect
// in App.
let firebasePromise = null;

export function getFirebase() {
  if (firebasePromise) return firebasePromise;
  firebasePromise = (async () => {
    // main.jsx gates the whole app on firebaseConfigError, so this should
    // never happen in production — but never initialise with a bad config.
    if (missingFirebaseConfig.length > 0) {
      return { app: null, auth: null, db: null };
    }
    const [appMod, authMod, firestoreMod] = await Promise.all([
      import("firebase/app"),
      import("firebase/auth"),
      import("firebase/firestore"),
    ]);
    // Prevent duplicate initialization during hot reload.
    const app = appMod.getApps().length
      ? appMod.getApp()
      : appMod.initializeApp(firebaseConfig);
    const auth = authMod.getAuth(app);
    const db = firestoreMod.getFirestore(app);
    return { app, auth, db, ...authMod, ...firestoreMod };
  })();
  firebasePromise.catch(() => {
    firebasePromise = null;
  });
  return firebasePromise;
}

// Backwards-compatible synchronous exports are gone on purpose: there is no `auth` / `db`
// value until the SDK loads.
export default getFirebase;
