// src/app/book/actions.ts
"use server";

import { createServiceClient } from "@/lib/supabase/service";
import { UNIT_TYPES } from "@/lib/units";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function createBooking(formData: FormData) {
  const supabase = createServiceClient();

  const full_name = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const unit_type = String(formData.get("unit_type") ?? "");
  const check_in = String(formData.get("check_in") ?? "");
  const check_out = String(formData.get("check_out") ?? "");

  if (!full_name || !email || !phone) {
    return { error: "Please fill in all your details." };
  }
  if (!UNIT_TYPES.some((t) => t.value === unit_type)) {
    return { error: "Please choose a unit type." };
  }
  if (!DATE_RE.test(check_in) || !DATE_RE.test(check_out)) {
    return { error: "Select check-in and check-out dates." };
  }

  const today = new Date().toISOString().slice(0, 10);
  if (check_in < today) return { error: "Check-in can't be in the past." };
  if (check_out <= check_in) {
    return { error: "Check-out must be after check-in." };
  }

  const nights = Math.round(
    (new Date(check_out).getTime() - new Date(check_in).getTime()) / 86_400_000
  );

  // All active rooms of the chosen type
  const { data: candidates, error: unitsError } = await supabase
    .from("units")
    .select("id, nightly_rate")
    .eq("unit_type", unit_type)
    .eq("is_active", true)
    .order("room_number");

  if (unitsError || !candidates || candidates.length === 0) {
    console.error("createBooking unitsError:", unitsError);
    return { error: "That unit type isn't available right now." };
  }

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .insert({ full_name, email, phone })
    .select()
    .single();

  if (customerError || !customer) {
    console.error("createBooking customerError:", customerError);
    return { error: "Could not save your details. Try again." };
  }

  // Try each room of this type in turn. The database exclusion constraint
  // rejects overlaps (23P01), so the first free room wins and races are safe.
  let booking: { id: string; total_amount: number } | null = null;
  let sawConflict = false;

  for (const unit of candidates) {
    const total_amount = Number(unit.nightly_rate) * nights; // priced server-side
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        unit_id: unit.id,
        customer_id: customer.id,
        check_in,
        check_out,
        total_amount,
        status: "pending",
      })
      .select("id, total_amount")
      .single();

    if (!error && data) {
      booking = data;
      break;
    }
    if (error?.code === "23P01") {
      sawConflict = true;
      continue;
    }
    console.error("createBooking bookingError:", error);
    break;
  }

  if (!booking) {
    await supabase.from("customers").delete().eq("id", customer.id);
    return {
      error: sawConflict
        ? "No rooms of that type are free for those dates. Try different dates or another unit type."
        : "Could not create your booking. Try again.",
    };
  }

  // Paystack is optional until the client's account is connected
  if (!process.env.PAYSTACK_SECRET_KEY) {
    return { pendingBookingId: booking.id };
  }

  const paystackRes = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: Math.round(Number(booking.total_amount) * 100), // pesewas
        currency: "GHS",
        reference: booking.id,
        callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/book/confirm`,
      }),
    }
  ).catch(() => null);

  const paystackData = paystackRes
    ? await paystackRes.json().catch(() => null)
    : null;

  if (!paystackData?.status) {
    console.error("createBooking paystackError:", paystackData);
    // release the dates so a failed payment setup doesn't block the room
    await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", booking.id);
    return { error: "Payment setup failed. Try again." };
  }

  return { paystackUrl: paystackData.data.authorization_url as string };
}