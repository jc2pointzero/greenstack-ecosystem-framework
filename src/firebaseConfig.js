// firebaseConfig.js — GreenStack 3.0
// Path: src/firebaseConfig.js  ← ROOT level (NOT src/firebase/firebaseConfig.js)
// ✅ IMPORTANT: All component imports must use '../firebaseConfig.js' or './firebaseConfig.js'
//    depending on depth. The '/firebase/' subdirectory does NOT exist in this project.

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// [BEE_HOOK: FIREBASE_CONFIG]
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};
// [BEE_HOOK_END]

const app = initializeApp(firebaseConfig);

// [BEE_HOOK: FIREBASE_SERVICES]
export const db      = getFirestore(app);
export const storage = getStorage(app);
// [BEE_HOOK_END]
