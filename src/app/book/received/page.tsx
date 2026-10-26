import Link from "next/link";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";

export default function BookingReceivedPage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 pt-24 text-center">
        <span className="font-body text-xs uppercase tracking-[0.3em] text-stone-500">
          Request received
        </span>
        <h1 className="font-display mt-4 text-3xl text-stone-900 sm:text-4xl">
          Thank you for your booking
        </h1>
        <p className="font-body mt-4 text-stone-600">
          We&apos;ve received your request and will confirm availability and
          payment details with you directly.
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
