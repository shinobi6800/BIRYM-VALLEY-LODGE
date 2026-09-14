// src/app/location/page.tsx
import Image from "next/image";
import Link from "next/link";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { MapPin, Navigation } from "lucide-react";

const ADDRESS =
  "Birym Valley Lodge, Bo Mpae St, S329 Bo Mpae St, Akim Oda";

export default function LocationPage() {
  const encoded = encodeURIComponent(ADDRESS);
  const embedSrc = `https://maps.google.com/maps?q=${encoded}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encoded}`;

  return (
    <>
      <NavBar />
      {/* Title banner */}
      <section className="relative flex h-[32vh] min-h-[220px] w-full items-end overflow-hidden sm:h-[38vh]">
        <Image
          src="/akim-oda.png"
          alt="Akim Oda"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="relative z-10 px-6 pb-10 sm:px-10 lg:px-16">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-white/80">
            Find us
          </span>
          <h1 className="font-display mt-2 text-3xl text-white sm:text-5xl">
            Our location
          </h1>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-16 pb-24 sm:px-10 sm:py-20 lg:px-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
          {/* Map */}
          <div className="order-2 lg:order-1">
            <div className="aspect-[4/3] w-full overflow-hidden border border-stone-200 sm:aspect-[16/10]">
              <iframe
                src={embedSrc}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Birym Valley Lodge location"
              />
            </div>
          </div>

          {/* Details card */}
          <div className="order-1 flex flex-col gap-8 lg:order-2">
            <div>
              <span className="font-body text-xs uppercase tracking-[0.25em] text-stone-500">
                Address
              </span>
              <div className="mt-4 flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-stone-400" />
                <p className="font-display text-lg leading-snug text-stone-900">
                  Bo Mpae St, S329
                  <br />
                  Akim Oda, Ghana
                </p>
              </div>
            </div>

            <Link
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center gap-3 border border-stone-900 bg-stone-900 px-6 py-4 font-body text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-stone-700"
            >
              <Navigation className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              Open in Google Maps
            </Link>

            <div className="border-t border-stone-200 pt-8">
              <span className="font-body text-xs uppercase tracking-[0.25em] text-stone-500">
                Getting here
              </span>
              <p className="font-body mt-4 text-sm leading-relaxed text-stone-600">
                Birym Valley Lodge sits just off Bo Mpae St in Akim Oda.
                Tap the button above for turn-by-turn directions from
                your current location, or share the address with your
                driver.
              </p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}