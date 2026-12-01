import { createServerFn } from "@tanstack/react-start";
import { reservationInquirySchema } from "@/lib/reservation-rules";
export const submitReservationRequest = createServerFn({ method: "POST" })
  .inputValidator((input) => reservationInquirySchema.parse(input))
  .handler(async ({ data }) => {
    try {
      const { storeReservation } = await import("./reservation-store.server");
      const id = storeReservation(data);
      try {
        const { sendReservationEmail } = await import("./reservation-email.server");
        await sendReservationEmail(data, id);
        return { success: true, notificationSent: true };
      } catch (error) {
        // Keep the saved request and do not invite duplicate submissions.
        // Log only its reference, never SMTP credentials or guest details.
        console.error("Reservation saved; email notification failed. Reference:", id);
        const details = error as { code?: unknown; responseCode?: unknown } | null;
        const knownCodes = ["EAUTH", "ECONNECTION", "ETIMEDOUT", "ESOCKET", "EDNS", "EENVELOPE", "EMESSAGE", "ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "ETLS", "CERT_HAS_EXPIRED", "DEPTH_ZERO_SELF_SIGNED_CERT", "ERR_TLS_CERT_ALTNAME_INVALID"];
        console.error("SMTP_DIAGNOSTIC", JSON.stringify({
          reference: id,
          code: typeof details?.code === "string" && knownCodes.includes(details.code) ? details.code : "UNKNOWN",
          responseCode: typeof details?.responseCode === "number" ? details.responseCode : null,
          missing: ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"].filter((key) => !process.env[key]),
          validPort: ["465", "587"].includes(process.env["SMTP_PORT"] || "465"),
        }));
        return { success: true, notificationSent: false };
      }
    } catch (error) {
      console.error("Could not store reservation inquiry.", error);
      throw new Error("No pudimos enviar tu solicitud. Inténtalo de nuevo.");
    }
  });
