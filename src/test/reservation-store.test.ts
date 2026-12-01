// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { storeReservation } from "../lib/reservation-store.server";

const directories: string[] = [];
afterEach(() => { for (const dir of directories.splice(0)) rmSync(dir, { recursive: true, force: true }); });
const inquiry = {
  fullName: "Persona de prueba", email: "test@example.com", phone: "+50312345678",
  arrivalDate: "2099-01-01", departureDate: "2099-01-03", guests: 2, message: "Consulta de prueba",
};
describe("Reservation persistence", () => {
  it("persists inquiries across connections without overwriting prior requests", () => {
    const dir = mkdtempSync(join(tmpdir(), "garcia-reservations-")); directories.push(dir);
    const filename = join(dir, "private", "reservations.sqlite");
    const id = storeReservation(inquiry, filename);
    storeReservation({ ...inquiry, message: "Segunda consulta" }, filename);
    const db = new DatabaseSync(filename, { readOnly: true });
    try {
      expect(db.prepare("SELECT COUNT(*) AS count FROM reservation_requests").get()?.["count"]).toBe(2);
      expect(db.prepare("SELECT * FROM reservation_requests WHERE id = ?").get(id)).toMatchObject({
        email: inquiry.email, full_name: inquiry.fullName, guests: 2, message: inquiry.message,
      });
    } finally { db.close(); }
  });
  it("rejects invalid inquiries before creating a database", () => {
    expect(() => storeReservation({ ...inquiry, guests: 9 })).toThrow();
    expect(() => storeReservation({ ...inquiry, departureDate: "2000-01-01" })).toThrow();
  });
});
