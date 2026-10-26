// src/app/book/page.tsx
import Image from "next/image";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { getUnitTypeSummaries } from "@/lib/units-server";
import { BookingForm } from "./booking-form";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string }>;
}) {
  const { unit } = await searchParams;
  const types = await getUnitTypeSummaries();

  return (
    <>
      <NavBar />

      {/* Slim title banner */}
      <section className="relative flex h-[32vh] min-h-[220px] w-full items-end overflow-hidden sm:h-[38vh]">
        <Image
          src="/booking-banner.png"
          alt="Birym Valley Lodge"
          fill
          priority
          className="object-cover"
        />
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

      <BookingForm types={types} initialUnit={unit} />

      <SiteFooter />
    </>
  );
}