import { DatabaseSync } from "node:sqlite";
import { resolve } from "node:path";
const filename = process.env.RESERVATIONS_DB_PATH;
if (!filename && process.env.NODE_ENV === "production") throw new Error("Configure RESERVATIONS_DB_PATH.");
const db = new DatabaseSync(filename || resolve("data/reservations.sqlite"), { readOnly: true });
try {
  console.log(JSON.stringify(db.prepare("SELECT * FROM reservation_requests ORDER BY created_at DESC").all(), null, 2));
} finally { db.close(); }
