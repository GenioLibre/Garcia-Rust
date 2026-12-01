import nodemailer from "nodemailer";
import type { ReservationInquiry } from "./reservation-rules";

export const reservationRecipients = {
  to: "contacto@garciatropicalhouses.com",
  bcc: "florgarcia0406@gmail.com",
};

export function createMailTransport() {
  const env = process.env;
  for (const key of ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"]) {
    if (!env[key]) throw new Error(`Missing ${key}`);
  }
  const port = Number(env["SMTP_PORT"] || "465");
  if (![465, 587].includes(port)) throw new Error("SMTP_PORT must be 465 or 587");
  return nodemailer.createTransport({
    host: env["SMTP_HOST"]!, port, secure: port === 465, requireTLS: true,
    auth: { user: env["SMTP_USER"]!, pass: env["SMTP_PASS"]! },
    connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 20000,
    disableFileAccess: true, disableUrlAccess: true,
  });
}

export function reservationEmail(data: ReservationInquiry, id: string) {
  return {
    from: { name: "Garcia's Tropical House", address: process.env["SMTP_FROM"] || process.env["SMTP_USER"] || "contacto@garciatropicalhouses.com" },
    ...reservationRecipients,
    replyTo: data.email,
    subject: `Nueva solicitud de reserva · ${data.arrivalDate} / ${data.departureDate}`,
    text: [
      "Nueva solicitud de reserva desde la web", `Referencia: ${id}`, "",
      `Nombre: ${data.fullName}`, `Correo: ${data.email}`, `Teléfono: ${data.phone}`,
      `Ingreso: ${data.arrivalDate}`, `Salida: ${data.departureDate}`,
      `Huéspedes: ${data.guests}`, "", "Mensaje:", data.message || "Sin mensaje adicional.",
      "", "Esta solicitud no confirma una reserva ni genera un cobro.",
    ].join("\n"),
  };
}

export async function sendReservationEmail(data: ReservationInquiry, id: string) {
  const transport = createMailTransport();
  try {
    const result = await transport.sendMail(reservationEmail(data, id));
    if (result.rejected.length || result.accepted.length !== 2) {
      throw new Error("SMTP did not accept both reservation recipients");
    }
  } finally { transport.close(); }
}
