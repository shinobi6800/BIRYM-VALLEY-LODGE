import { redirect } from "next/navigation";
import { UUID_RE, verifyAndConfirmBooking } from "@/lib/paystack";

export const dynamic = "force-dynamic";

export default async function BookingConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const reference = params.reference ?? params.trxref;

  if (!reference || !UUID_RE.test(reference)) {
    redirect("/book");
  }

  await verifyAndConfirmBooking(reference);
  redirect(`/book/received?id=${reference}`);
}
