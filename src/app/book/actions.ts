// src/app/book/actions.ts
"use server";

import { createServiceClient } from "@/lib/supabase/service";

export async function createBooking(formData: FormData) {
  const supabase = createServiceClient();

  const full_name = formData.get("full_name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const unit_type = formData.get("unit_type") as string;
  const check_in = formData.get("check_in") as string;
  const check_out = formData.get("check_out") as string;
  const total_amount = Number(formData.get("total_amount"));

  // 1. Insert customer
  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .insert({ full_name, email, phone })
    .select()
    .single();

  if (customerError) {
    console.error("createBooking customerError:", customerError);
    return { error: "Could not save your details. Try again." };
  }

  // 2. Find an active unit of this type
  const { data: unit, error: unitError } = await supabase
    .from("units")
    .select("id")
    .eq("unit_type", unit_type)
    .eq("is_active", true)
    .limit(1)
    .single();

  if (unitError || !unit) {
    console.error("createBooking unitError:", unitError);
    return { error: "That unit type isn't available right now." };
  }

  // 3. Create pending booking — DB exclusion constraint blocks overlaps
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert({
      unit_id: unit.id,
      customer_id: customer.id,
      check_in,
      check_out,
      total_amount,
      status: "pending",
    })
    .select()
    .single();

  if (bookingError) {
    console.error("createBooking bookingError:", bookingError);
    return { error: "Those dates just got booked. Pick different dates." };
  }

  // 4. Initialize Paystack transaction
  const paystackRes = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount: total_amount * 100, // pesewas
      currency: "GHS",
      reference: booking.id,
      callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/book/confirm`,
    }),
  });

  const paystackData = await paystackRes.json();

  if (!paystackData.status) {
    console.error("createBooking paystackError:", paystackData);
    return { error: "Payment setup failed. Try again." };
  }

  return { paystackUrl: paystackData.data.authorization_url };
}