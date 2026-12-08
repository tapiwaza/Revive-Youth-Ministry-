/* ============================================================
   REVIVE — SHARED BACKEND CONFIG
   ============================================================
   This is the ONE file you need to touch to connect the site
   to your own Firebase project. Everything else just calls the
   functions below.

   SETUP (about 10 minutes, see the full guide sent alongside
   this file):
   1. Go to https://console.firebase.google.com → Add project
   2. Once created, click the </> (web) icon to register a web app
   3. Copy the firebaseConfig object it gives you and paste it
      below, replacing the placeholder.
   4. In the Firebase console, go to Build → Firestore Database
      → Create database → start in PRODUCTION mode.
   5. Go to the "Rules" tab in Firestore and paste the rules from
      the setup guide, then click Publish.
   That's it — no server, no hosting bill, nothing to maintain.
   ============================================================ */

const firebaseConfig = {
  apiKey: "AIzaSyBZj73Evuw0AILf8pZMD37KuZD-W5E0ACg",
  authDomain: "revive-youth.firebaseapp.com",
  projectId: "revive-youth",
  storageBucket: "revive-youth.firebasestorage.app",
  messagingSenderId: "574784716948",
  appId: "1:574784716948:web:b8c388b031f3c5f59a3481",
  measurementId: "G-8SBMML8K0C"
};

/* ============================================================
   Everything below this line you can leave alone.
   ============================================================ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore, collection, addDoc, getDocs, doc, getDoc,
  query, orderBy, limit, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const isConfigured = firebaseConfig.apiKey !== "REPLACE_ME";

let db = null;
if (isConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

/* ---- local fallback so the site still works before Firebase is wired up ---- */
const LOCAL_KEY_PREFIX = "revive-demo-";
function localFallbackList(coll) {
  return JSON.parse(localStorage.getItem(LOCAL_KEY_PREFIX + coll) || "[]");
}
function localFallbackAdd(coll, data) {
  const list = localFallbackList(coll);
  list.push({ ...data, id: String(Date.now()) });
  localStorage.setItem(LOCAL_KEY_PREFIX + coll, JSON.stringify(list));
}

/**
 * Submit an anonymous message to a collection ("wednesday_questions"
 * or "womens_day_notes"). Write-only from the site's point of view.
 */
export async function submitMessage(collectionName, data) {
  if (!isConfigured) {
    localFallbackAdd(collectionName, data);
    return { ok: true, mode: "local-demo" };
  }
  try {
    await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp()
    });
    return { ok: true, mode: "firebase" };
  } catch (err) {
    console.error("submitMessage failed:", err);
    return { ok: false, error: err.message };
  }
}

/**
 * Fetch messages from a PUBLIC collection (used for Women's Day
 * notes, which are meant to be seen by other visitors). Do not
 * use this for Wednesday questions — those are read only in the
 * Firebase console by design.
 */
export async function fetchPublicMessages(collectionName, max = 50) {
  if (!isConfigured) {
    return localFallbackList(collectionName);
  }
  try {
    const q = query(collection(db, collectionName), orderBy("createdAt", "desc"), limit(max));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.error("fetchPublicMessages failed:", err);
    return [];
  }
}

/**
 * Reads a single boolean flag from settings/{flagName}, e.g. to
 * check whether the Wednesday question box should be shown.
 * Defaults to `false` (closed) if unset or unreachable, so the
 * box is opt-in rather than accidentally left open.
 */
export async function isFeatureOpen(flagName) {
  if (!isConfigured) {
    return localStorage.getItem(LOCAL_KEY_PREFIX + "flag-" + flagName) === "true";
  }
  try {
    const snap = await getDoc(doc(db, "settings", flagName));
    return snap.exists() ? !!snap.data().open : false;
  } catch (err) {
    console.error("isFeatureOpen failed:", err);
    return false;
  }
}

export const backendMode = isConfigured ? "firebase" : "local-demo";

/* Shared handles for other modules (e.g. stars.js for #AdoptAStar). */
export { db, firebaseConfig };
