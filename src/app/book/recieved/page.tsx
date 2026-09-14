// src/app/book/page.tsx
"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { createBooking } from "./actions";

const unitOptions = [
  {
    value: "studio",
    label: "Studio",
    rate: 700,
    blurb: "Compact & self-catering",
  },
  {
    value: "one_bedroom",
    label: "1 Bedroom",
    rate: 950,
    blurb: "Private bedroom & living space",
  },
  {
    value: "two_bedroom",
    label: "2 Bedroom",
    rate: 1400,
    blurb: "Room to spread out",
  },
];

export default function BookPage() {
  const [range, setRange] = useState<{ from?: Date; to?: Date }>({});
  const [unit, setUnit] = useState(unitOptions[0].value);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nights =
    range.from && range.to
      ? Math.max(
          1,
          Math.round(
            (range.to.getTime() - range.from.getTime()) / 86_400_000
          )
        )
      : 0;

  const selectedUnit = unitOptions.find((u) => u.value === unit)!;
  const total = nights * selectedUnit.rate;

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
    formData.set("check_in", range.from.toISOString().slice(0, 10));
    formData.set("check_out", range.to.toISOString().slice(0, 10));
    formData.set("total_amount", String(total));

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
  }

  return (
    <>
      <NavBar />

      {/* Slim title banner */}
      <section className="relative flex h-[32vh] min-h-[220px] w-full items-end overflow-hidden sm:h-[38vh]">
        <div className="absolute inset-0 bg-gradient-to-br from-stone-300 to-stone-400" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="relative z-10 px-6 pb-10 sm:px-10 lg:px-16">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-white/80">
            Reserve
          </span>
          <h1 className="font-display mt-2 text-3xl text-white sm:text-5xl">
            Book your stay
          </h1>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-16 pb-32 sm:px-10 sm:py-20 lg:px-16 lg:pb-20">
        <form
          action={handleSubmit}
          className="grid grid-cols-1 gap-14 lg:grid-cols-[1fr_360px] lg:gap-20"
        >
          {/* LEFT — the actual flow */}
          <div className="flex flex-col gap-14">
            {/* Unit select */}
            <div>
              <div className="mb-5 flex items-baseline justify-between">
                <Label className="font-body text-xs uppercase tracking-[0.25em] text-stone-500">
                  01 — Unit type
                </Label>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {unitOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => setUnit(opt.value)}
                    className={`group relative overflow-hidden border p-5 text-left transition-all duration-300 ${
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
                      GHS {opt.rate}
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
                  onSelect={(r) => setRange(r ?? {})}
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

            {/* Desktop submit (mobile uses sticky bar instead) */}
            <Button
              type="submit"
              disabled={submitting}
              className="hidden rounded-none bg-stone-900 py-6 font-body text-xs uppercase tracking-[0.25em] text-white hover:bg-stone-700 lg:flex"
            >
              {submitting ? "Processing..." : "Continue to payment"}
            </Button>
          </div>

          {/* RIGHT — sticky summary (desktop only) */}
          <aside className="hidden lg:block">
            <div className="sticky top-32 border border-stone-200 p-8">
              <span className="font-body text-xs uppercase tracking-[0.25em] text-stone-500">
                Summary
              </span>
              <h3 className="font-display mt-2 text-2xl text-stone-900">
                {selectedUnit.label}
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
                  <dd className="text-stone-900">GHS {selectedUnit.rate}</dd>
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
          type="submit"
          form="__book_form"
          disabled={submitting}
          onClick={(e) => {
            e.preventDefault();
            const formEl = document.querySelector("form");
            formEl?.requestSubmit();
          }}
          className="rounded-none bg-stone-900 px-8 py-6 font-body text-xs uppercase tracking-[0.2em] text-white hover:bg-stone-700"
        >
          {submitting ? "..." : "Book"}
        </Button>
      </div>

      <SiteFooter />
    </>
  );
}