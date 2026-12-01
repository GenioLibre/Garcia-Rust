import { createMailTransport, sendReservationEmail } from "../src/lib/reservation-email.server.ts";

try {
  const transport = createMailTransport();
  try { await transport.verify(); } finally { transport.close(); }
  console.log("Conexión y autenticación SMTP verificadas.");
  if (process.argv.includes("--send")) {
    await sendReservationEmail({
      fullName: "PRUEBA TÉCNICA — no es una reserva", email: "contacto@garciatropicalhouses.com",
      phone: "No aplica", arrivalDate: "2099-01-01", departureDate: "2099-01-02",
      guests: 1, message: "Prueba del envío de notificaciones a info con copia oculta a Flor.",
    }, `PRUEBA-${Date.now()}`);
    console.log("SMTP aceptó ambos destinatarios. Confirma recepción en ambas bandejas, incluido spam.");
  }
} catch {
  console.error("No se pudo verificar/enviar. Revisa SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS y SMTP_FROM en cPanel.");
  process.exitCode = 1;
}
