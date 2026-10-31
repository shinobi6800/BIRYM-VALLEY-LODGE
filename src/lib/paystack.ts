import { createServiceClient } from "@/lib/supabase/service";

export type VerifyResult = "confirmed" | "pending" | "failed" | "error";

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Asks Paystack whether a booking has been paid and, if so, confirms it.
// The booking id is used as the Paystack reference.
export async function verifyAndConfirmBooking(
  reference: string
): Promise<VerifyResult> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !UUID_RE.test(reference)) return "error";

  const supabase = createServiceClient();

  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select("id, status, total_amount")
    .eq("id", reference)
    .maybeSingle();

  if (bookingError || !booking) return "error";
  if (booking.status === "confirmed" || booking.status === "completed") {
    return "confirmed";
  }
  if (booking.status === "cancelled") return "failed";

  let res: Response;
  try {
    res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
      }
    );
  } catch (err) {
    console.error("paystack verify fetch failed:", err);
    return "error";
  }

  // Paystack answers 404 when the guest hasn't started or finished paying
  if (res.status === 404) return "pending";

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.status || !json.data) {
    console.error("paystack verify error:", res.status, json);
    return "error";
  }

  // Set PAYSTACK_DEBUG=1 in the environment to log the full response once
  if (process.env.PAYSTACK_DEBUG === "1") {
    console.log("Paystack verify response:", JSON.stringify(json, null, 2));
  }

  const tx = json.data;
  if (tx.status === "failed" || tx.status === "reversed") return "failed";
  if (tx.status !== "success") return "pending";

  // The amount paid must cover the booking total
  const expected = Math.round(Number(booking.total_amount) * 100);
  if (Number(tx.amount) < expected || (tx.currency && tx.currency !== "GHS")) {
    console.error("paystack verify: amount or currency mismatch", {
      expected,
      paid: tx.amount,
      currency: tx.currency,
    });
    return "error";
  }

  const auth = tx.authorization ?? {};
  const { error: updateError } = await supabase
    .from("bookings")
    .update({
      status: "confirmed",
      paystack_ref: tx.reference,
      payment_channel: tx.channel ?? null,
      momo_network: auth.bank ?? null,
      momo_number: auth.account_number ?? null,
      paid_at: tx.paid_at ?? null,
    })
    .eq("id", reference)
    .eq("status", "pending");

  if (updateError) {
    console.error("paystack verify: could not update booking:", updateError);
    return "error";
  }

  return "confirmed";
}
