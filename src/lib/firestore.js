import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldPath, FieldValue, getFirestore } from "firebase-admin/firestore";

// Credentials come from FIREBASE_SERVICE_ACCOUNT_BASE64: the service account
// JSON file, base64-encoded (keeps the private key's newlines intact on Vercel).
function loadServiceAccount() {
  const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (!encoded) return null;
  return JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
}

let db = null;

export function getDb() {
  if (db) return db;
  const serviceAccount = loadServiceAccount();
  if (!serviceAccount) return null;
  const app =
    getApps()[0] ?? initializeApp({ credential: cert(serviceAccount) });
  db = getFirestore(app);
  return db;
}

// The whole schedule lives in one document, as a map of slots. A page load
// is then a single read, which keeps the site well inside the free quota.
const SCHEDULE_DOC = "schedule/main";

export function slotId(className, day, time) {
  return `${className}|${day}|${time}`;
}

function slotPath(id) {
  return new FieldPath("entries", id);
}

export async function listEntries(firestore) {
  const snap = await firestore.doc(SCHEDULE_DOC).get();
  const entries = Object.values(snap.get("entries") ?? {});
  return entries.sort((a, b) => a.class_name.localeCompare(b.class_name));
}

export async function upsertEntry(firestore, { className, day, time, activity, professor }) {
  const ref = firestore.doc(SCHEDULE_DOC);
  const id = slotId(className, day, time);
  return firestore.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const existing = snap.exists ? snap.get(slotPath(id)) : undefined;
    const entry = {
      id,
      class_name: className,
      day,
      time,
      activity,
      professor,
      created_at: existing?.created_at ?? new Date().toISOString(),
    };
    if (snap.exists) {
      tx.update(ref, slotPath(id), entry);
    } else {
      tx.set(ref, { entries: { [id]: entry } });
    }
    return entry;
  });
}

export async function deleteEntry(firestore, { className, day, time }) {
  const ref = firestore.doc(SCHEDULE_DOC);
  const snap = await ref.get();
  if (!snap.exists) return;
  await ref.update(slotPath(slotId(className, day, time)), FieldValue.delete());
}

export async function listPartners(firestore) {
  const snap = await firestore.collection("partners").orderBy("name").get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}
