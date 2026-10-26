"use client";

import { useRef, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UnitTypeSummary } from "@/lib/units";
import { createBooking } from "./actions";

type DateRangeValue = { from: Date | undefined; to?: Date | undefined };

// Local-date formatting (toISOString shifts the day for guests east of GMT)
function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function BookingForm({
  types,
  initialUnit,
}: {
  types: UnitTypeSummary[];
  initialUnit?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [range, setRange] = useState<DateRangeValue>({ from: undefined });
  const [unit, setUnit] = useState(
    types.find((t) => t.value === initialUnit)?.value ?? types[0]?.value ?? ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = types.find((t) => t.value === unit);
  const rate = selected?.rate ?? 0;

  const nights =
    range.from && range.to
      ? Math.max(
          1,
          Math.round((range.to.getTime() - range.from.getTime()) / 86_400_000)
        )
      : 0;

  const total = nights * rate;

  const dateLabel =
    range.from && range.to
      ? `${range.from.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${range.to.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
      : "Select dates";

  async function handleSubmit(formData: FormData) {
    if (!range.from || !range.to) {
      setError("Select check-in and check-out dates.");
      return;
    }
    setError(null);
    setSubmitting(true);

    formData.set("unit_type", unit);
    formData.set("check_in", toISODate(range.from));
    formData.set("check_out", toISODate(range.to));

    const result = await createBooking(formData);

    if (result?.error) {
      setError(result.error);
      setSubmitting(false);
      return;
    }
    if (result?.paystackUrl) {
      window.location.href = result.paystackUrl;
      return;
    }
    if (result?.pendingBookingId) {
      window.location.href = `/book/received?id=${result.pendingBookingId}`;
      return;
    }
    setSubmitting(false);
  }

  if (types.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="font-body text-stone-600">
          No units are available to book right now. Please contact us directly.
        </p>
      </main>
    );
  }

  return (
    <>
      <main className="mx-auto max-w-6xl px-6 py-16 pb-32 sm:px-10 sm:py-20 lg:px-16 lg:pb-20">
        <form
          ref={formRef}
          action={handleSubmit}
          className="grid grid-cols-1 gap-14 lg:grid-cols-[1fr_360px] lg:gap-20"
        >
          {/* LEFT: the flow */}
          <div className="flex flex-col gap-14">
            {/* Unit select */}
            <div>
              <Label className="font-body mb-5 block text-xs uppercase tracking-[0.25em] text-stone-500">
                01 — Unit type
              </Label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {types.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => setUnit(opt.value)}
                    className={`border p-5 text-left transition-all duration-300 ${
                      unit === opt.value
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 text-stone-900 hover:border-stone-400"
                    }`}
                  >
                    <div className="font-display text-lg">{opt.label}</div>
                    <p
                      className={`font-body mt-1 text-xs ${
                        unit === opt.value ? "text-white/70" : "text-stone-500"
                      }`}
                    >
                      {opt.blurb}
                    </p>
                    <div
                      className={`font-body mt-4 border-t pt-3 text-sm ${
                        unit === opt.value
                          ? "border-white/20 text-white"
                          : "border-stone-200 text-stone-900"
                      }`}
                    >
                      GHS {opt.rate.toLocaleString()}
                      <span className="opacity-60"> / night</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Dates */}
            <div>
              <Label className="font-body mb-5 block text-xs uppercase tracking-[0.25em] text-stone-500">
                02 — Dates
              </Label>
              <div className="overflow-x-auto">
                <Calendar
                  mode="range"
                  selected={range}
                  onSelect={(r) => setRange(r ?? { from: undefined })}
                  disabled={{ before: new Date() }}
                  numberOfMonths={1}
                  className="w-full min-w-[280px] rounded-none border border-stone-200 p-4 sm:min-w-0"
                />
              </div>
            </div>

            {/* Guest details */}
            <div>
              <Label className="font-body mb-5 block text-xs uppercase tracking-[0.25em] text-stone-500">
                03 — Your details
              </Label>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label
                    htmlFor="full_name"
                    className="font-body mb-2 block text-xs uppercase tracking-[0.15em] text-stone-500"
                  >
                    Full name
                  </Label>
                  <Input
                    id="full_name"
                    name="full_name"
                    required
                    className="h-12 rounded-none border-stone-300 focus-visible:ring-stone-900"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="email"
                    className="font-body mb-2 block text-xs uppercase tracking-[0.15em] text-stone-500"
                  >
                    Email
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="h-12 rounded-none border-stone-300 focus-visible:ring-stone-900"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="phone"
                    className="font-body mb-2 block text-xs uppercase tracking-[0.15em] text-stone-500"
                  >
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    required
                    className="h-12 rounded-none border-stone-300 focus-visible:ring-stone-900"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p className="font-body -mt-6 text-sm text-red-600">{error}</p>
            )}

            {/* Desktop submit (mobile uses the sticky bar) */}
            <Button
              type="submit"
              disabled={submitting}
              className="hidden rounded-none bg-stone-900 py-6 font-body text-xs uppercase tracking-[0.25em] text-white hover:bg-stone-700 lg:flex"
            >
              {submitting ? "Processing..." : "Continue to payment"}
            </Button>
          </div>

          {/* RIGHT: sticky summary (desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-32 border border-stone-200 p-8">
              <span className="font-body text-xs uppercase tracking-[0.25em] text-stone-500">
                Summary
              </span>
              <h3 className="font-display mt-2 text-2xl text-stone-900">
                {selected?.label}
              </h3>

              <dl className="font-body mt-6 space-y-4 text-sm">
                <div className="flex justify-between border-b border-stone-100 pb-4">
                  <dt className="text-stone-500">Dates</dt>
                  <dd className="text-stone-900">{dateLabel}</dd>
                </div>
                <div className="flex justify-between border-b border-stone-100 pb-4">
                  <dt className="text-stone-500">Nights</dt>
                  <dd className="text-stone-900">{nights || "—"}</dd>
                </div>
                <div className="flex justify-between border-b border-stone-100 pb-4">
                  <dt className="text-stone-500">Rate</dt>
                  <dd className="text-stone-900">
                    GHS {rate.toLocaleString()}
                  </dd>
                </div>
              </dl>

              <div className="font-body mt-6 flex items-baseline justify-between">
                <span className="text-sm text-stone-500">Total</span>
                <span className="font-display text-2xl text-stone-900">
                  GHS {total.toLocaleString()}
                </span>
              </div>
            </div>
          </aside>
        </form>
      </main>

      {/* Mobile sticky summary bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between border-t border-stone-200 bg-white/95 px-6 py-4 backdrop-blur-sm lg:hidden">
        <div className="font-body">
          <div className="text-[10px] uppercase tracking-[0.2em] text-stone-500">
            {nights > 0 ? `${nights} night${nights > 1 ? "s" : ""}` : dateLabel}
          </div>
          <div className="font-display text-lg text-stone-900">
            GHS {total.toLocaleString()}
          </div>
        </div>
        <Button
          type="button"
          disabled={submitting}
          onClick={() => formRef.current?.requestSubmit()}
          className="rounded-none bg-stone-900 px-8 py-6 font-body text-xs uppercase tracking-[0.2em] text-white hover:bg-stone-700"
        >
          {submitting ? "..." : "Book"}
        </Button>
      </div>
    </>
  );
}
