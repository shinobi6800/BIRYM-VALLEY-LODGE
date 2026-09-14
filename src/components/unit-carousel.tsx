// src/components/unit-carousel.tsx
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const units = [
  {
    type: "Studio",
    price: "700",
    blurb: "Compact, self-catering, everything within reach.",
  },
  {
    type: "1 Bedroom",
    price: "950",
    blurb: "A private bedroom with a separate living space.",
  },
  {
    type: "2 Bedroom",
    price: "1,400",
    blurb: "Room to spread out — ideal for families or groups.",
  },
];

function PlaceholderImage({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-stone-300 to-stone-400">
      <span className="font-body text-xs uppercase tracking-widest text-stone-600">
        {label}
      </span>
    </div>
  );
}

export function UnitCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const scrollToIndex = (next: number) => {
    const clamped = Math.max(0, Math.min(units.length - 1, next));
    setIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[clamped] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  return (
    <div>
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-8 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {units.map((unit) => (
          <Link
            key={unit.type}
            href={`/units/${unit.type.toLowerCase().replace(" ", "-")}`}
            className="group w-[320px] flex-shrink-0 snap-start sm:w-[380px]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-110">
                <PlaceholderImage label={`${unit.type} photo`} />
              </div>

              {/* caption overlay, slides up + fades in on hover */}
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/10 to-transparent p-6 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <p className="font-body translate-y-3 text-sm text-white/90 transition-transform duration-500 group-hover:translate-y-0">
                  {unit.blurb}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-1">
              <h3 className="font-display text-xl text-stone-900">
                {unit.type}
              </h3>
              <p className="font-body text-sm text-stone-900">
                From <span className="font-medium">GHS {unit.price}</span> /
                night
              </p>
              <span className="font-body mt-2 w-fit border-b border-stone-900 pb-0.5 text-xs uppercase tracking-[0.2em] text-stone-900 transition-opacity group-hover:opacity-60">
                View unit
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* arrows + counter, FS style */}
      <div className="mt-8 flex items-center gap-6">
        <button
          onClick={() => scrollToIndex(index - 1)}
          disabled={index === 0}
          aria-label="Previous"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => scrollToIndex(index + 1)}
          disabled={index === units.length - 1}
          aria-label="Next"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <span className="font-body text-xs tracking-widest text-stone-500">
          {index + 1} / {units.length}
        </span>
      </div>
    </div>
  );
}