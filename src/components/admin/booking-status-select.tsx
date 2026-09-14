// src/components/admin/booking-status-select.tsx
"use client";

import { updateBookingStatus } from "@/app/admin/actions";

export function BookingStatusSelect({
  bookingId,
  status,
}: {
  bookingId: string;
  status: string;
}) {
  return (
    <select
      defaultValue={status}
      onChange={(e) => updateBookingStatus(bookingId, e.target.value)}
      className={`border px-2 py-1 text-xs uppercase tracking-wide ${
        status === "confirmed"
          ? "border-green-300 bg-green-50 text-green-700"
          : status === "cancelled"
          ? "border-red-300 bg-red-50 text-red-700"
          : "border-amber-300 bg-amber-50 text-amber-700"
      }`}
    >
      <option value="pending">Pending</option>
      <option value="confirmed">Confirmed</option>
      <option value="cancelled">Cancelled</option>
      <option value="completed">Completed</option>
    </select>
  );
}