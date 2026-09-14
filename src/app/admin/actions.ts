// src/app/admin/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/require-admin";


export async function login(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Invalid email or password." };

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function updateBookingStatus(bookingId: string, status: string) {
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", bookingId);

  if (error) console.error("updateBookingStatus error:", error);
  revalidatePath("/admin");
}

export async function toggleUnitActive(unitId: string, isActive: boolean) {
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("units")
    .update({ is_active: isActive })
    .eq("id", unitId);

  if (error) console.error("toggleUnitActive error:", error);
  revalidatePath("/admin");
}

export async function addUnit(formData: FormData) {
  const supabase = createServiceClient();
  const unit_type = formData.get("unit_type") as string;
  const name = formData.get("name") as string;
  const nightly_rate = Number(formData.get("nightly_rate"));
  const capacity =
    unit_type === "studio" ? 2 : unit_type === "one_bedroom" ? 3 : 5;

  const { error } = await supabase
    .from("units")
    .insert({ unit_type, name, nightly_rate, capacity, is_active: true });

  if (error) console.error("addUnit error:", error);
  revalidatePath("/admin");
}

export async function addManualBooking(formData: FormData) {
  const supabase = createServiceClient();

  const full_name = formData.get("full_name") as string;
  const email = (formData.get("email") as string) || "";
  const phone = formData.get("phone") as string;
  const unit_id = formData.get("unit_id") as string;
  const check_in = formData.get("check_in") as string;
  const check_out = formData.get("check_out") as string;
  const total_amount = Number(formData.get("total_amount"));
  const status = (formData.get("status") as string) || "confirmed";

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .insert({ full_name, email, phone })
    .select()
    .single();

  if (customerError) {
    console.error("addManualBooking customerError:", customerError);
    return { error: "Could not save guest details." };
  }

  const { error: bookingError } = await supabase.from("bookings").insert({
    unit_id,
    customer_id: customer.id,
    check_in,
    check_out,
    total_amount,
    status,
  });

  if (bookingError) {
    console.error("addManualBooking bookingError:", bookingError);
    if (bookingError.code === "23P01") {
      return { error: "That unit is already booked for overlapping dates." };
    }
    return { error: "Could not create the booking." };
  }

  revalidatePath("/admin");
  return { success: true };
}

export async function extendBooking(
  bookingId: string,
  newCheckOut: string,
  additionalAmount: number
) {
  const supabase = createServiceClient();

  const { data: booking, error: fetchError } = await supabase
    .from("bookings")
    .select("total_amount")
    .eq("id", bookingId)
    .single();

  if (fetchError || !booking) {
    console.error("extendBooking fetchError:", fetchError);
    return { error: "Could not find that booking." };
  }

  const { error } = await supabase
    .from("bookings")
    .update({
      check_out: newCheckOut,
      total_amount: Number(booking.total_amount) + additionalAmount,
    })
    .eq("id", bookingId);

  if (error) {
    console.error("extendBooking error:", error);
    if (error.code === "23P01") {
      return { error: "Those dates conflict with another booking on this unit." };
    }
    return { error: "Could not extend the stay." };
  }

  revalidatePath("/admin");
  return { success: true };
}

export async function checkOutBooking(bookingId: string) {
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("bookings")
    .update({ status: "completed" })
    .eq("id", bookingId);

  if (error) console.error("checkOutBooking error:", error);
  revalidatePath("/admin");
}