// src/app/page.tsx
import Image from "next/image";
import Link from "next/link";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { UnitCarousel } from "@/components/unit-carousel";

export default function Home() {
  return (
    <>
      <NavBar />

      {/* Hero — full bleed, scrim, serif headline w/ italic emphasis */}
      <section className="relative flex h-screen w-full items-end justify-start overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/home-hero.png"
            alt="Birym Valley Lodge exterior"
            fill
            priority
            className="object-cover"
          />
          {/* Scrim so text pops */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20" />
        </div>

        <div className="relative z-10 flex flex-col gap-5 px-6 pb-24 text-white sm:px-16 sm:pb-32">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-white/80">
            Akim Oda
          </span>
          <h1 className="font-display max-w-xl text-4xl leading-tight font-normal sm:text-6xl">
            Everyday life, but make it <em className="italic">luxury</em>
          </h1>
          <Link
            href="#units"
            className="font-body mt-2 w-fit border-b border-white pb-1 text-xs uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-70"
          >
            Discover your space
          </Link>
        </div>

        <span className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 font-body text-[10px] uppercase tracking-[0.3em] text-white/70">
          Scroll to discover more
        </span>
      </section>

      {/* Full-bleed statement banner */}
      <section className="relative flex h-[70vh] w-full items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/section-home.png"
            alt="Life at Birym Valley Lodge"
            fill
            className="object-cover"
          />
          {/* Scrim so text pops */}
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <h2 className="font-display relative z-10 max-w-lg px-6 text-center text-3xl leading-snug font-normal text-white sm:text-4xl">
          The definition of <em className="italic">everyday</em> luxury,
          <br /> right here in Akim Oda
        </h2>
      </section>

      {/* Units — animated carousel, FS "Featured Properties" pattern */}
      <section id="units" className="mx-auto max-w-7xl px-6 py-28 sm:px-10">
        <div className="mb-14 max-w-lg">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-stone-500">
            Accommodation
          </span>
          <h2 className="font-display mt-3 text-3xl text-stone-900 sm:text-4xl">
            Choose your space
          </h2>
          <p className="font-body mt-4 text-stone-500">
            Every unit is self-catering and fully furnished, from a night to
            an extended stay.
          </p>
        </div>

        <UnitCarousel />
      </section>

      {/* Amenities strip */}
      <section id="amenities" className="border-t border-stone-200 bg-stone-50 px-6 py-28 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 max-w-lg">
            <span className="font-body text-xs uppercase tracking-[0.3em] text-stone-500">
              Amenities
            </span>
            <h2 className="font-display mt-3 text-3xl text-stone-900 sm:text-4xl">
              Everything you need .
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {["Free Wi-Fi", "Self-Catering Kitchen", "Air Conditioning", "Secure Parking"].map(
              (item) => (
                <div key={item} className="font-body text-sm text-stone-700">
                  <div className="mb-3 h-px w-8 bg-stone-400" />
                  {item}
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* Location */}
      <section id="location" className="relative flex h-[60vh] w-full items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/akim-oda.png"
            alt="Birym Valley Lodge location in Akim Oda"
            fill
            className="object-cover"
          />
          {/* Scrim so text pops */}
          <div className="absolute inset-0 bg-black/55" />
          {/* Subtle top fade from the stone-50 amenities section above */}
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-stone-50/60 to-transparent" />
        </div>
        <div className="relative z-10 flex flex-col items-center gap-4 text-center text-white">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-white/80">
            Find Us
          </span>
          <h2 className="font-display text-3xl sm:text-4xl">Akim Oda, Ghana</h2>
          <Link
            href="/location"
            className="font-body mt-2 w-fit border-b border-white pb-1 text-xs uppercase tracking-[0.2em] text-white hover:opacity-70"
          >
            <span>Get Directions</span>
          </Link>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}