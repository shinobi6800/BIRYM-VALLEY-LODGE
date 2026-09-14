// src/components/admin/manual-booking-dialog.tsx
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
import { addManualBooking } from "@/app/admin/actions";

type Unit = {
  id: string;
  name: string;
  unit_type: string;
  nightly_rate: number;
  is_active: boolean;
};

export function ManualBookingDialog({ units }: { units: Unit[] }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activeUnits = units.filter((u) => u.is_active);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);

    const result = await addManualBooking(formData);

    setSubmitting(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="rounded-none bg-stone-900 px-5 font-body text-xs uppercase tracking-[0.2em] text-white hover:bg-stone-700" />
        }
      >
        + New booking
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Add manual booking
          </DialogTitle>
        </DialogHeader>

        <form action={handleSubmit} className="flex flex-col gap-4 pt-2">
          <div>
            <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
              Guest name
            </Label>
            <Input name="full_name" required className="rounded-none" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
                Phone
              </Label>
              <Input name="phone" required className="rounded-none" />
            </div>
            <div>
              <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
                Email (optional)
              </Label>
              <Input name="email" type="email" className="rounded-none" />
            </div>
          </div>

          <div>
            <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
              Unit
            </Label>
            <select
              name="unit_id"
              required
              className="w-full border border-stone-300 px-3 py-2 text-sm"
            >
              {activeUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — GHS {u.nightly_rate}/night
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
                Check-in
              </Label>
              <Input name="check_in" type="date" required className="rounded-none" />
            </div>
            <div>
              <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
                Check-out
              </Label>
              <Input name="check_out" type="date" required className="rounded-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
                Total (GHS)
              </Label>
              <Input
                name="total_amount"
                type="number"
                required
                className="rounded-none"
              />
            </div>
            <div>
              <Label className="font-body mb-1.5 block text-xs uppercase tracking-wide text-stone-500">
                Status
              </Label>
              <select
                name="status"
                defaultValue="confirmed"
                className="w-full border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          {error && <p className="font-body text-sm text-red-600">{error}</p>}

          <Button
            type="submit"
            disabled={submitting}
            className="mt-2 rounded-none bg-stone-900 py-5 font-body text-xs uppercase tracking-[0.2em] text-white hover:bg-stone-700"
          >
            {submitting ? "Saving..." : "Save booking"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}