// src/app/book/confirm/page.tsx
import Link from "next/link";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { createServiceClient } from "@/lib/supabase/service";

async function verifyAndConfirm(reference: string) {
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${reference}`,
    {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    }
  );
  const data = await res.json();

  if (!data.status || data.data.status !== "success") {
    return { success: false };
  }

  const tx = data.data;
  const auth = tx.authorization ?? {};

  const supabase = createServiceClient();
  await supabase
    .from("bookings")
    .update({
      status: "confirmed",
      paystack_ref: tx.reference,
      payment_channel: tx.channel ?? null,
      momo_network: auth.bank ?? null, // MTN / Telecel / AirtelTigo, for mobile_money channel
      momo_number: auth.account_number ?? null,
      paid_at: tx.paid_at ?? null,
    })
    .eq("id", reference); // reference was set to booking.id at initialize

  return { success: true };
}

export default async function BookingConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const reference = params.reference ?? params.trxref;

  const result = reference
    ? await verifyAndConfirm(reference)
    : { success: false };

  return (
    <>
      <NavBar />
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 pt-24 text-center">
        <span className="font-body text-xs uppercase tracking-[0.3em] text-stone-500">
          {result.success ? "Payment confirmed" : "Payment issue"}
        </span>
        <h1 className="font-display mt-4 text-3xl text-stone-900 sm:text-4xl">
          {result.success
            ? "Your booking is confirmed"
            : "We couldn't confirm that payment"}
        </h1>
        <p className="font-body mt-4 text-stone-600">
          {result.success
            ? "We've received your payment and reserved your unit. See you soon."
            : "If money left your account, contact us and we'll sort it out — don't retry the payment yet."}
        </p>
        <Link
          href="/"
          className="font-body mt-8 border-b border-stone-900 pb-1 text-xs uppercase tracking-[0.2em] text-stone-900 hover:opacity-60"
        >
          Back to home
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}