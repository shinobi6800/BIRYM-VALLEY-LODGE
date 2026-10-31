import Link from "next/link";
import { Check, CheckCircle2, Clock, SearchX, XCircle } from "lucide-react";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { BookingStatusActions } from "@/components/booking-status-actions";
import { createServiceClient } from "@/lib/supabase/service";
import { UUID_RE } from "@/lib/paystack";
import { UNIT_TYPE_LABELS } from "@/lib/units";

export const dynamic = "force-dynamic";

const LODGE_PHONES = ["0244947044", "0593195384"];

type BookingRow = {
  id: string;
  status: string;
  check_in: string;
  check_out: string;
  total_amount: number | string;
  paystack_ref: string | null;
  payment_channel: string | null;
  momo_network: string | null;
  paid_at: string | null;
  customers: { full_name: string } | null;
  units: { unit_type: string } | null;
};

type StepState = "done" | "current" | "todo";

const STEPS = ["Booking received", "Payment", "Confirmed"];

const OUTLINE_BTN =
  "font-body inline-flex items-center justify-center border border-stone-300 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-stone-900 transition-colors hover:bg-stone-50";
const PRIMARY_BTN =
  "font-body inline-flex items-center justify-center bg-stone-900 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-stone-700";

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function fmtDateTime(d: string) {
  return new Date(d).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Accra",
  });
}

function methodLabel(channel: string | null, network: string | null) {
  if (!channel) return "";
  const base =
    channel === "mobile_money"
      ? "Mobile Money"
      : channel === "card"
        ? "Card"
        : channel.replace(/_/g, " ");
  return channel === "mobile_money" && network ? `${base} (${network})` : base;
}

async function getBooking(id: string) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, status, check_in, check_out, total_amount, paystack_ref, payment_channel, momo_network, paid_at, customers(full_name), units(unit_type)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) console.error("booking status page error:", error);
  return data as unknown as BookingRow | null;
}

function getView(status: string, paidOnline: boolean, paymentsEnabled: boolean) {
  switch (status) {
    case "confirmed":
      return paidOnline
        ? {
            title: "Payment received",
            message:
              "Thank you. Your booking is confirmed and your room is reserved.",
            tone: "success" as const,
            steps: ["done", "done", "done"] as StepState[],
          }
        : {
            title: "Booking confirmed",
            message:
              "Your room is reserved. Full payment is due on or before arrival.",
            tone: "success" as const,
            steps: ["done", "done", "done"] as StepState[],
          };
    case "completed":
      return {
        title: "Thank you for staying",
        message: "We hope you enjoyed your stay at Birym Valley Lodge.",
        tone: "neutral" as const,
        steps: ["done", "done", "done"] as StepState[],
      };
    case "cancelled":
      return {
        title: "Booking cancelled",
        message:
          "This booking has been cancelled. If you think this is a mistake, please contact us.",
        tone: "danger" as const,
        steps: null,
      };
    default:
      return paymentsEnabled
        ? {
            title: "Checking your payment",
            message:
              "We're waiting for your payment to be confirmed. This usually takes a few moments, and this page updates by itself.",
            tone: "pending" as const,
            steps: ["done", "current", "todo"] as StepState[],
          }
        : {
            title: "Booking request received",
            message:
              "Thank you. The lodge will contact you to confirm your booking and arrange payment. Full payment is due on or before arrival.",
            tone: "pending" as const,
            steps: ["done", "current", "todo"] as StepState[],
          };
  }
}

const TONES = {
  success: { icon: CheckCircle2, chip: "bg-green-50 text-green-600" },
  pending: { icon: Clock, chip: "bg-amber-50 text-amber-600" },
  danger: { icon: XCircle, chip: "bg-red-50 text-red-600" },
  neutral: { icon: CheckCircle2, chip: "bg-stone-100 text-stone-600" },
};

function Stepper({ states }: { states: StepState[] }) {
  return (
    <ol className="flex items-start">
      {STEPS.map((label, i) => {
        const state = states[i];
        return (
          <li
            key={label}
            className="relative flex flex-1 flex-col items-center text-center"
          >
            {i > 0 && (
              <span
                className={`absolute top-4 h-px ${
                  state === "todo" ? "bg-stone-200" : "bg-stone-900"
                }`}
                style={{ left: "-50%", width: "100%" }}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium ${
                state === "done"
                  ? "border-stone-900 bg-stone-900 text-white"
                  : state === "current"
                    ? "animate-pulse border-amber-500 bg-white text-amber-600"
                    : "border-stone-200 bg-white text-stone-400"
              }`}
            >
              {state === "done" ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span
              className={`font-body mt-2 text-[11px] sm:text-xs ${
                state === "todo" ? "text-stone-400" : "text-stone-900"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Row({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3 text-sm">
      <dt className="font-body text-stone-500">{label}</dt>
      <dd
        className={`text-right text-stone-900 ${
          mono ? "font-mono tracking-wide" : "font-body"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function Shell({
  title,
  message,
  icon: Icon,
  chip,
  children,
}: {
  title: string;
  message: string;
  icon: React.ElementType;
  chip: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <NavBar />

      <section className="bg-stone-900 px-6 pb-36 pt-32 text-center text-white sm:pb-40 sm:pt-36">
        <span className="font-body text-[11px] uppercase tracking-[0.3em] text-white/60 sm:text-xs">
          Booking status
        </span>
        <h1 className="font-display mt-3 text-[clamp(2.25rem,6vw,3.75rem)] font-medium leading-[1.08]">
          {title}
        </h1>
        <p className="font-body mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
          {message}
        </p>
      </section>

      <main className="relative -mt-16 bg-stone-50 px-4 pb-24 sm:px-6">
        <div className="relative mx-auto max-w-xl bg-white px-6 pb-8 pt-14 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.25)] ring-1 ring-stone-200 sm:px-10">
          <div
            className={`absolute left-1/2 top-0 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ring-8 ring-white ${chip}`}
          >
            <Icon className="h-8 w-8" strokeWidth={1.5} />
          </div>
          {children}
        </div>

        <p className="font-body mx-auto mt-8 max-w-xl text-center text-sm text-stone-500">
          Need help? Call{" "}
          {LODGE_PHONES.map((p, i) => (
            <span key={p}>
              {i > 0 && " or "}
              <a href={`tel:${p}`} className="underline underline-offset-4">
                {p}
              </a>
            </span>
          ))}
          .
        </p>
      </main>

      <SiteFooter />
    </>
  );
}

export default async function BookingStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const booking = id && UUID_RE.test(id) ? await getBooking(id) : null;
  const paymentsEnabled = Boolean(process.env.PAYSTACK_SECRET_KEY);

  if (!booking) {
    return (
      <Shell
        title="We couldn't find that booking"
        message="The link may be incomplete. Please check it, or contact us and we'll help."
        icon={SearchX}
        chip="bg-stone-100 text-stone-600"
      >
        <div className="grid grid-cols-2 gap-3">
          <Link href="/" className={OUTLINE_BTN}>
            Back to home
          </Link>
          <Link href="/contact" className={PRIMARY_BTN}>
            Contact us
          </Link>
        </div>
      </Shell>
    );
  }

  const paidOnline =
    Boolean(booking.paystack_ref) &&
    (booking.status === "confirmed" || booking.status === "completed");
  const view = getView(booking.status, paidOnline, paymentsEnabled);
  const tone = TONES[view.tone];

  const nights = Math.round(
    (new Date(booking.check_out).getTime() -
      new Date(booking.check_in).getTime()) /
      86_400_000
  );

  const method = methodLabel(booking.payment_channel, booking.momo_network);
  const paymentText = paidOnline
    ? method
      ? `Paid · ${method}`
      : "Paid"
    : booking.status === "pending"
      ? paymentsEnabled
        ? "Awaiting payment"
        : "Awaiting confirmation"
      : booking.status === "confirmed"
        ? "Due on or before arrival"
        : "—";

  return (
    <Shell
      title={view.title}
      message={view.message}
      icon={tone.icon}
      chip={tone.chip}
    >
      {view.steps && (
        <div className="mb-8">
          <Stepper states={view.steps} />
        </div>
      )}

      <dl className="divide-y divide-dashed divide-stone-200 border-y border-dashed border-stone-200">
        <Row
          label="Reference"
          value={`BVL-${booking.id.slice(0, 8).toUpperCase()}`}
          mono
        />
        <Row label="Guest" value={booking.customers?.full_name ?? "—"} />
        <Row
          label="Room type"
          value={UNIT_TYPE_LABELS[booking.units?.unit_type ?? ""] ?? "—"}
        />
        <Row label="Check-in" value={fmtDate(booking.check_in)} />
        <Row label="Check-out" value={fmtDate(booking.check_out)} />
        <Row label="Nights" value={String(nights)} />
        <Row label="Payment" value={paymentText} />
        {paidOnline && booking.paid_at && (
          <Row label="Paid on" value={fmtDateTime(booking.paid_at)} />
        )}
      </dl>

      <div className="flex items-baseline justify-between pt-5">
        <span className="font-body text-sm text-stone-500">Total</span>
        <span className="font-display text-3xl font-semibold text-stone-900">
          GHS {Number(booking.total_amount).toLocaleString("en-GB")}
        </span>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        {booking.status === "pending" && (
          <BookingStatusActions
            bookingId={booking.id}
            label={paymentsEnabled ? "Check payment status" : "Refresh status"}
          />
        )}

        {booking.status === "cancelled" && (
          <Link href="/book" className={PRIMARY_BTN}>
            Book again
          </Link>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Link href="/" className={OUTLINE_BTN}>
            Back to home
          </Link>
          <Link href="/contact" className={OUTLINE_BTN}>
            Contact us
          </Link>
        </div>
      </div>
    </Shell>
  );
}
