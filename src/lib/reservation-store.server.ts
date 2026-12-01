import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { reservationInquirySchema, type ReservationInquiry } from "./reservation-rules";
export function storeReservation(input: ReservationInquiry, databasePath?: string) {
  const data = reservationInquirySchema.parse(input);
  const configured = databasePath ?? process.env["RESERVATIONS_DB_PATH"];
  if (!configured && process.env["NODE_ENV"] === "production") {
    throw new Error("Configure RESERVATIONS_DB_PATH outside the deployment directory.");
  }
  if (configured && !isAbsolute(configured)) throw new Error("RESERVATIONS_DB_PATH must be absolute.");
  const filename = configured ?? resolve("data/reservations.sqlite");
  mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  try {
    db.exec(`PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS reservation_requests (
        id TEXT PRIMARY KEY, created_at TEXT NOT NULL,
        full_name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
        arrival_date TEXT NOT NULL, departure_date TEXT NOT NULL,
        guests INTEGER NOT NULL CHECK(guests BETWEEN 1 AND 8), message TEXT NOT NULL
      );`);
    const id = randomUUID();
    db.prepare("INSERT INTO reservation_requests VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .run(id, new Date().toISOString(), data.fullName, data.email, data.phone,
        data.arrivalDate, data.departureDate, data.guests, data.message);
    return id;
  } finally { db.close(); }
}
