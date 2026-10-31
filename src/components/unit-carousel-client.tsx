"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UnitTypeSummary } from "@/lib/units";

export function UnitCarouselClient({ types }: { types: UnitTypeSummary[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const scrollToIndex = (next: number) => {
    const clamped = Math.max(0, Math.min(types.length - 1, next));
    setIndex(clamped);
    const card = trackRef.current?.children[clamped] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  const onScroll = () => {
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    if (!track || !first) return;
    const step = first.offsetWidth + 32; // card width + gap-8
    setIndex(Math.min(types.length - 1, Math.round(track.scrollLeft / step)));
  };

  if (types.length === 0) return null;

  return (
    <div>
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-8 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {types.map((t) => (
          <Link
            key={t.value}
            href={`/book?unit=${t.value}`}
            className="group w-[320px] flex-shrink-0 snap-start sm:w-[380px]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              {t.image ? (
                <Image
                  src={t.image}
                  alt={t.label}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-stone-300 to-stone-400 transition-transform duration-700 ease-out group-hover:scale-110">
                  <span className="font-body text-xs uppercase tracking-widest text-stone-600">
                    {t.label}
                  </span>
                </div>
              )}

              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/10 to-transparent p-6 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <p className="font-body translate-y-3 text-sm text-white/90 transition-transform duration-500 group-hover:translate-y-0">
                  {t.blurb}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-1">
              <h3 className="font-display text-2xl font-medium text-stone-900">{t.label}</h3>
              <p className="font-body text-sm text-stone-900">
                From{" "}
                <span className="font-medium">
                  GHS {t.rate.toLocaleString()}
                </span>{" "}
                / night
              </p>
              <span className="font-body mt-2 w-fit border-b border-stone-900 pb-0.5 text-xs uppercase tracking-[0.2em] text-stone-900 transition-opacity group-hover:opacity-60">
                Reserve
              </span>
            </div>
          </Link>
        ))}
      </div>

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
          disabled={index === types.length - 1}
          aria-label="Next"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <span className="font-body text-xs tracking-widest text-stone-500">
          {index + 1} / {types.length}
        </span>
      </div>
    </div>
  );
}
