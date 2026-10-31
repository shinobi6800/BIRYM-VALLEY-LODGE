"use server";

import { UUID_RE, verifyAndConfirmBooking } from "@/lib/paystack";
import { createServiceClient } from "@/lib/supabase/service";

export async function checkPaymentStatus(
  bookingId: string
): Promise<{ status: string; message: string }> {
  if (!UUID_RE.test(bookingId)) {
    return { status: "error", message: "That booking reference isn't valid." };
  }

  const supabase = createServiceClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("status")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return { status: "error", message: "We couldn't find that booking." };
  }
  if (booking.status !== "pending") {
    return { status: booking.status, message: "Status updated." };
  }

  // No Paystack key yet: the lodge confirms bookings by hand in the dashboard
  if (!process.env.PAYSTACK_SECRET_KEY) {
    return {
      status: "pending",
      message: "Still waiting for the lodge to confirm. Please check back soon.",
    };
  }

  const result = await verifyAndConfirmBooking(bookingId);
  switch (result) {
    case "confirmed":
      return { status: "confirmed", message: "Payment confirmed." };
    case "failed":
      return {
        status: "failed",
        message: "The payment didn't go through. Please contact us.",
      };
    case "error":
      return {
        status: "error",
        message: "We couldn't check right now. Please try again shortly.",
      };
    default:
      return {
        status: "pending",
        message:
          "No payment received yet. If you've just paid, give it a moment and try again.",
      };
  }
}
