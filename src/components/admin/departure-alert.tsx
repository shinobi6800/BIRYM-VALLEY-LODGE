// src/components/admin/departure-alert.tsx
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { extendBooking, checkOutBooking } from "@/app/admin/actions";

type Booking = {
  id: string;
  check_out: string;
  total_amount: number;
  units: { name: string; nightly_rate: number } | null;
  customers: { full_name: string; phone: string } | null;
};

function daysOverdue(checkOut: string) {
  const today = new Date().toISOString().slice(0, 10);
  const diff = Math.round(
    (new Date(today).getTime() - new Date(checkOut).getTime()) / 86_400_000
  );
  return diff;
}

export function DepartureAlert({ booking }: { booking: Booking }) {
  const [open, setOpen] = useState(false);
  const [nights, setNights] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const rate = booking.units?.nightly_rate ?? 0;
  const additionalAmount = nights * rate;
  const overdue = daysOverdue(booking.check_out);

  function newCheckOutDate() {
    const d = new Date(booking.check_out);
    d.setDate(d.getDate() + nights);
    return d.toISOString().slice(0, 10);
  }

  async function handleExtend() {
    setSubmitting(true);
    setError(null);
    const result = await extendBooking(booking.id, newCheckOutDate(), additionalAmount);
    setSubmitting(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
  }

  async function handleCheckOut() {
    setSubmitting(true);
    await checkOutBooking(booking.id);
    setSubmitting(false);
    setOpen(false);
  }

  return (
    <div className="flex items-center justify-between border border-amber-300 bg-amber-50 px-5 py-4">
      <div className="font-body text-sm">
        <span className="font-medium text-stone-900">
          {booking.customers?.full_name}
        </span>
        <span className="text-stone-600">
          {" — "}
          {booking.units?.name}
          {overdue > 0
            ? ` — stay ended ${overdue} day${overdue > 1 ? "s" : ""} ago`
            : " — stay ends today"}
        </span>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button className="rounded-none border border-stone-900 bg-white px-4 py-2 font-body text-xs uppercase tracking-wide text-stone-900 hover:bg-stone-900 hover:text-white" />
          }
        >
          Manage
        </DialogTrigger>

        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {booking.customers?.full_name}
            </DialogTitle>
          </DialogHeader>

          <p className="font-body -mt-2 text-sm text-stone-500">
            Ask if they'd like to extend their stay, or check them out.
          </p>

          <div className="mt-4 flex flex-col gap-4">
            <div>
              <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
                Extend by (nights)
              </Label>
              <Input
                type="number"
                min={1}
                value={nights}
                onChange={(e) => setNights(Number(e.target.value))}
                className="rounded-none"
              />
            </div>

            <div className="font-body flex justify-between border-t border-stone-100 pt-3 text-sm">
              <span className="text-stone-500">
                New checkout: {newCheckOutDate()}
              </span>
              <span className="font-medium text-stone-900">
                +GHS {additionalAmount.toLocaleString()}
              </span>
            </div>

            {error && <p className="font-body text-sm text-red-600">{error}</p>}

            <Button
              onClick={handleExtend}
              disabled={submitting}
              className="rounded-none bg-stone-900 py-5 font-body text-xs uppercase tracking-[0.2em] text-white hover:bg-stone-700"
            >
              {submitting ? "Saving..." : "Extend & bill for extra nights"}
            </Button>

            <Button
              onClick={handleCheckOut}
              disabled={submitting}
              className="rounded-none border border-stone-300 bg-white py-5 font-body text-xs uppercase tracking-[0.2em] text-stone-900 hover:bg-stone-50"
            >
              Guest is checking out
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}