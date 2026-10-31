import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  Snowflake,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { UnitCarousel } from "@/components/unit-carousel";
import { Reveal } from "@/components/reveal";
import { UNIT_TYPES } from "@/lib/units";

// Placeholder list until the lodge confirms its amenities.
// The kitchenette note comes from the rate card.
const AMENITIES = [
  { icon: Wifi, title: "Free Wi-Fi", note: "" },
  { icon: Snowflake, title: "Air Conditioning", note: "" },
  { icon: UtensilsCrossed, title: "Kitchenette", note: "One and two bedroom units" },
  { icon: Car, title: "Secure Parking", note: "" },
];

const BTN_PRIMARY =
  "font-body inline-flex items-center justify-center bg-white px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-stone-900 transition-colors hover:bg-stone-200";
const BTN_OUTLINE =
  "font-body inline-flex items-center justify-center border border-white/60 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-white/10";

const EYEBROW =
  "font-body text-[11px] uppercase tracking-[0.3em] sm:text-xs";
const H2 =
  "font-display text-[clamp(2rem,4.5vw,3.5rem)] font-medium leading-[1.1]";
const BODY = "font-body text-base leading-relaxed sm:text-lg";

export default function Home() {
  // First three unit photos, for the gallery teaser
  const galleryPhotos = UNIT_TYPES.map((t) => t.image)
    .filter((src): src is string => Boolean(src))
    .slice(0, 3);

  return (
    <>
      <NavBar />

      {/* Hero */}
      <section className="relative flex min-h-[100svh] w-full items-end overflow-hidden">
        <Image
          src="/home-hero.png"
          alt="Birym Valley Lodge exterior"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/50 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-28 pt-40 text-white sm:px-10 sm:pb-36 lg:px-16">
          <div className="flex items-center gap-4">
            <span className="h-px w-10 bg-white/60" />
            <span className={`${EYEBROW} text-white/85`}>Akim Oda, Ghana</span>
          </div>

          <h1 className="font-display mt-6 max-w-4xl text-[clamp(2.75rem,8vw,6.5rem)] font-medium leading-[1.02] tracking-tight">
            Everyday life, but make it{" "}
            <em className="font-normal italic">luxury</em>
          </h1>

          <p className={`${BODY} mt-6 max-w-xl text-white/80`}>
            Classic, Deluxe and Executive studios, plus one and two bedroom
            units.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link href="/book" className={BTN_PRIMARY}>
              Book your stay
            </Link>
            <Link href="#units" className={BTN_OUTLINE}>
              Explore the rooms
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex">
          <span className="font-body text-[10px] uppercase tracking-[0.3em] text-white/60">
            Scroll
          </span>
          <span className="h-10 w-px bg-white/40" />
        </div>
      </section>

      {/* Statement banner */}
      <section className="relative isolate flex min-h-[70svh] w-full items-center justify-center overflow-hidden py-24">
        <Image
          src="/section-home.png"
          alt="Life at Birym Valley Lodge"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />
        <Reveal className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-[clamp(2rem,5vw,3.75rem)] font-medium leading-[1.1] text-white">
            The definition of <em className="font-normal italic">everyday</em>{" "}
            luxury, right here in Akim Oda
          </h2>
        </Reveal>
      </section>

      {/* Units */}
      <section
        id="units"
        className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 sm:px-10 sm:py-28 lg:px-16 lg:py-36"
      >
        <Reveal>
          <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-2 lg:items-end lg:gap-16">
            <div>
              <span className={`${EYEBROW} text-stone-500`}>Accommodation</span>
              <h2 className={`${H2} mt-4 text-stone-900`}>
                Choose your <em className="font-normal italic">space</em>
              </h2>
            </div>
            <p className={`${BODY} text-stone-600 lg:max-w-md lg:justify-self-end`}>
              Choose from Classic, Deluxe and Executive studios, or a one or two
              bedroom unit.
            </p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <UnitCarousel />
        </Reveal>
      </section>

      {/* Gallery teaser */}
      <section className="bg-stone-950 px-6 py-20 text-white sm:px-10 sm:py-28 lg:px-16 lg:py-36">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Reveal>
            <span className={`${EYEBROW} text-white/60`}>Gallery</span>
            <h2 className={`${H2} mt-4`}>
              Take a look <em className="font-normal italic">inside</em>
            </h2>
            <p className={`${BODY} mt-6 max-w-md text-white/70`}>
              Flip through our photo book to see the rooms and the lodge.
            </p>
            <Link
              href="/catalog"
              className="group font-body mt-8 inline-flex items-center gap-3 border border-white/40 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-stone-900"
            >
              Open the gallery
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          {galleryPhotos.length > 0 && (
            <Reveal delay={120}>
              <div className="grid grid-cols-3 gap-3 sm:gap-5">
                {galleryPhotos.map((src, i) => (
                  <div
                    key={src}
                    className={`relative aspect-[3/4] overflow-hidden ${
                      i === 1 ? "mt-8 sm:mt-14" : ""
                    }`}
                  >
                    <Image
                      src={src}
                      alt="Birym Valley Lodge room photo"
                      fill
                      sizes="(min-width: 1024px) 22vw, 30vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Amenities */}
      <section
        id="amenities"
        className="scroll-mt-20 bg-stone-50 px-6 py-20 sm:px-10 sm:py-28 lg:px-16 lg:py-36"
      >
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <span className={`${EYEBROW} text-stone-500`}>Amenities</span>
            <h2 className={`${H2} mt-4 text-stone-900`}>
              Everything you <em className="font-normal italic">need</em>
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden border border-stone-200 bg-stone-200 lg:grid-cols-4">
              {AMENITIES.map(({ icon: Icon, title, note }) => (
                <div
                  key={title}
                  className="flex flex-col gap-5 bg-stone-50 p-6 sm:p-8"
                >
                  <Icon className="h-6 w-6 text-stone-700" strokeWidth={1.5} />
                  <div>
                    <p className="font-body text-sm font-medium text-stone-900 sm:text-base">
                      {title}
                    </p>
                    {note && (
                      <p className="font-body mt-1 text-xs text-stone-500 sm:text-sm">
                        {note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Location */}
      <section
        id="location"
        className="relative isolate flex min-h-[60svh] w-full items-center justify-center overflow-hidden py-24"
      >
        <Image
          src="/akim-oda.png"
          alt="Birym Valley Lodge location in Akim Oda"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-stone-50/60 to-transparent" />

        <Reveal className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-5 px-6 text-center text-white">
          <span className={`${EYEBROW} text-white/80`}>Find us</span>
          <h2 className={H2}>Akim Oda, Ghana</h2>
          <p className={`${BODY} text-white/75`}>
            Same street as Akim State College, Akim Oda, Eastern Region.
          </p>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row">
            <Link href="/location" className={BTN_PRIMARY}>
              Get directions
            </Link>
            <Link href="/contact" className={BTN_OUTLINE}>
              Contact us
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </>
  );
}
