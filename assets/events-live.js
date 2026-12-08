/* Events that admins add on admin.html, stored in Firestore "events". */
import { db } from '../backend.js';
import { collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export function watchEvents(callback) {
  if (!db) { callback([]); return () => {}; }
  return onSnapshot(collection(db, 'events'), snap => {
    callback(snap.docs.map(d => ({ id: 'e-' + d.id, ...d.data() })).filter(e => e.title && (e.date || e.repeat)));
  }, err => { console.error('watchEvents failed:', err); callback([]); });
}
