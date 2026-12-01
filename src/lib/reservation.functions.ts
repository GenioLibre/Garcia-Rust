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
      } catch {
        // Keep the saved request and do not invite duplicate submissions.
        // Log only its reference, never SMTP credentials or guest details.
        console.error("Reservation saved; email notification failed. Reference:", id);
        return { success: true, notificationSent: false };
      }
    } catch (error) {
      console.error("Could not store reservation inquiry.", error);
      throw new Error("No pudimos enviar tu solicitud. Inténtalo de nuevo.");
    }
  });
