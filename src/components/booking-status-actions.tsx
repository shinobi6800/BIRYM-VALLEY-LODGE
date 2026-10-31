"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { checkPaymentStatus } from "@/app/book/received/actions";

export function BookingStatusActions({
  bookingId,
  label,
}: {
  bookingId: string;
  label: string;
}) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const polls = useRef(0);

  const check = useCallback(
    (manual: boolean) => {
      startTransition(async () => {
        const res = await checkPaymentStatus(bookingId);
        if (manual) setMessage(res.message);
        router.refresh();
      });
    },
    [bookingId, router]
  );

  // Re-check every 10 seconds for about two minutes
  useEffect(() => {
    const timer = setInterval(() => {
      polls.current += 1;
      if (polls.current > 12) {
        clearInterval(timer);
        return;
      }
      check(false);
    }, 10_000);
    return () => clearInterval(timer);
  }, [check]);

  return (
    <div>
      <button
        onClick={() => check(true)}
        disabled={busy}
        className="font-body inline-flex w-full items-center justify-center gap-2 bg-stone-900 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-stone-700 disabled:opacity-60"
      >
        <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />
        {busy ? "Checking..." : label}
      </button>

      {message && (
        <p
          aria-live="polite"
          className="font-body mt-3 text-center text-sm text-stone-700"
        >
          {message}
        </p>
      )}

      <p className="font-body mt-3 text-center text-xs text-stone-400">
        This page also checks automatically for a couple of minutes.
      </p>
    </div>
  );
}
