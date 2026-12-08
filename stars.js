/* ============================================================
   #AdoptAStar: shared logic for the Star wall, reservations and admin.
   Campaign settings live in CAMPAIGN below.
   ============================================================ */
import { db } from './backend.js';
import {
  collection, doc, onSnapshot, runTransaction, getDoc, updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { STARS } from './stars-data.js';

export const CAMPAIGN = {
  price: 500,                 // Rand per Star
  holdDays: 5,                // unpaid reservations are released after this
  ends: '31 January 2027',
  driveDate: '14 February 2027',
  home: "Orange Farm Children's Home",
  // Shown only after someone reserves a Star (on their private reservation page).
  bank: {
    bank: 'Discovery Bank',
    accountName: 'Tapiwa Mamvura',
    accountNumber: '12814720455',
    branchCode: '679000'
  },
  whatsappGroup: 'https://chat.whatsapp.com/GvnzoMci7d8Gda2K4IwF6z',
  // WhatsApp number that receives proof of payment, international format without + (e.g. '27821234567').
  // Shown only to Parents who reserved a Star. Leave empty to hide the "Send proof" button.
  proofWhatsApp: '27815257914'
};

export { STARS };
const HOLD_MS = CAMPAIGN.holdDays * 24 * 60 * 60 * 1000;

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  return new Date(ts).getTime();
}

/** 'available' | 'reserved' | 'paid', treating an expired hold as available. */
export function effectiveStatus(star, now = Date.now()) {
  if (!star || !star.status) return 'available';
  if (star.status === 'reserved' && now - toMillis(star.reservedAt) > HOLD_MS) return 'available';
  return star.status;
}

export function holdEndsAt(reservedAt) {
  return new Date(toMillis(reservedAt) + HOLD_MS);
}

/** Live list of all Stars (merged with the pseudonym list), sorted by name. */
export function watchStars(callback, onError) {
  return onSnapshot(collection(db, 'stars'), snap => {
    const live = {};
    snap.forEach(d => { live[d.id] = d.data(); });
    const list = STARS.map(s => ({ ...s, ...(live[s.id] || {}), ready: !!live[s.id] }));
    callback(list);
  }, err => { console.error('watchStars failed:', err); onError && onError(err); });
}

export function makeReference(starName, surname) {
  const clean = v => String(v).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 20);
  return `STAR-${clean(starName)}-${clean(surname)}`;
}

/**
 * Reserve a Star. Throws Error('taken') if someone else got there first,
 * Error('not-ready') if the Star hasn't been set up by an admin yet.
 * Returns the reservation id (keep it secret: it's the Parent's private link).
 */
export async function reserveStar({ starId, firstName, surname, contact, anonymous }) {
  const star = STARS.find(s => s.id === starId);
  if (!star) throw new Error('unknown-star');
  const starRef = doc(db, 'stars', starId);
  const resRef = doc(collection(db, 'reservations'));
  const reference = makeReference(star.name, surname);

  await runTransaction(db, async tx => {
    const snap = await tx.get(starRef);
    if (!snap.exists()) throw new Error('not-ready');
    if (effectiveStatus(snap.data()) !== 'available') throw new Error('taken');
    tx.update(starRef, { status: 'reserved', reservedAt: serverTimestamp(), reservationId: resRef.id });
    tx.set(resRef, {
      starId, starName: star.name, firstName: firstName.trim(), reference,
      anonymous: !!anonymous, status: 'reserved', createdAt: serverTimestamp()
    });
    tx.set(doc(db, 'reservation_contacts', resRef.id), {
      surname: surname.trim(), contact: contact.trim(), createdAt: serverTimestamp()
    });
  });
  return resRef.id;
}

export async function getReservation(rid) {
  const snap = await getDoc(doc(db, 'reservations', rid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export function watchReservation(rid, callback) {
  return onSnapshot(doc(db, 'reservations', rid),
    snap => callback(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    err => { console.error(err); callback(null); });
}

export async function claimPaid(rid) {
  await updateDoc(doc(db, 'reservations', rid), { claimedPaidAt: serverTimestamp() });
}

export function watchStar(starId, callback) {
  return onSnapshot(doc(db, 'stars', starId),
    snap => callback(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    err => { console.error(err); callback(null); });
}
