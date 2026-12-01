// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import nodemailer from "nodemailer";
import { createMailTransport, reservationEmail, sendReservationEmail } from "../lib/reservation-email.server";

const inquiry = { fullName: "Persona de prueba", email: "guest@example.com", phone: "+50312345678", arrivalDate: "2099-01-01", departureDate: "2099-01-02", guests: 2, message: "Consulta" };
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe("Reservation email", () => {
  it("addresses both recipients while keeping CCO out of the visible message", async () => {
    // Capture the MIME message without streamTransport's intentional keepBcc override.
    const transport = nodemailer.createTransport({
      name: "smtp-capture", version: "1.0.0",
      send(mail, callback) {
        const envelope = mail.message.getEnvelope();
        mail.message.build((error, message) => callback(error, { envelope, message, messageId: mail.message.messageId() }));
      },
    });
    const result = await transport.sendMail(reservationEmail(inquiry, "test-id"));
    const message = result.message.toString();
    expect(result.envelope.to).toEqual(["contacto@garciatropicalhouses.com", "florgarcia0406@gmail.com"]);
    expect(message).toContain("To: contacto@garciatropicalhouses.com");
    expect(message).toContain("Reply-To: guest@example.com");
    expect(message).not.toMatch(/^Bcc:/mi);
    expect(message).not.toContain("florgarcia0406@gmail.com");
    expect(message).toContain("test-id");
  });
  it("fails clearly without SMTP configuration", () => {
    vi.stubEnv("SMTP_HOST", "");
    expect(createMailTransport).toThrow("Missing SMTP_HOST");
  });
  it("does not report success when SMTP rejects the hidden recipient", async () => {
    vi.stubEnv("SMTP_HOST", "smtp.example.com"); vi.stubEnv("SMTP_USER", "sender@example.com"); vi.stubEnv("SMTP_PASS", "test-only");
    const transport = nodemailer.createTransport({ streamTransport: true });
    vi.spyOn(transport, "sendMail").mockResolvedValue({ accepted: ["contacto@garciatropicalhouses.com"], rejected: ["florgarcia0406@gmail.com"] } as never);
    vi.spyOn(nodemailer, "createTransport").mockReturnValue(transport as never);
    await expect(sendReservationEmail(inquiry, "test-id")).rejects.toThrow("both reservation recipients");
  });
});
