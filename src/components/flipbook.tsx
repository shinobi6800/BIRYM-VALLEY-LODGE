"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import type { CatalogImage } from "@/lib/catalog";

type Mode = 1 | 2; // 1 = single page (phones), 2 = two-page spread (desktop)

type Page =
  | { kind: "cover" }
  | { kind: "end" }
  | { kind: "blank" }
  | { kind: "image"; img: CatalogImage; part: "whole" | "left" | "right" };

type Leaf = { front: Page; back: Page | null };

const PAPER = "#f6f2ea";
const QUERY = "(min-width: 900px)";

const CSS = `
.flip-leaf { transition: transform 900ms cubic-bezier(.645,.045,.355,1), z-index 0s linear 450ms; }
.flip-shade { transition: opacity 900ms ease; }
.flip-shift { transition: transform 900ms cubic-bezier(.645,.045,.355,1); }
.flip-shadow { transition: left 900ms cubic-bezier(.645,.045,.355,1), right 900ms cubic-bezier(.645,.045,.355,1); }
@media (prefers-reduced-motion: reduce) {
  .flip-leaf, .flip-shade, .flip-shift, .flip-shadow {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
  }
}
`;

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getSnapshot = (): Mode => (window.matchMedia(QUERY).matches ? 2 : 1);
const getServerSnapshot = (): Mode | null => null;

const isLandscape = (img: CatalogImage) => img.width / img.height > 1.15;

function buildPages(images: CatalogImage[], mode: Mode): Page[] {
  if (mode === 1) {
    const body: Page[] = images.map((img) => ({
      kind: "image",
      img,
      part: "whole",
    }));
    return [{ kind: "cover" }, ...body, { kind: "end" }];
  }

  // Two-page spreads: odd indexes are left pages, even indexes are right pages.
  // A landscape photo spans a spread, so its left half must sit on an odd index.
  const pages: Page[] = [{ kind: "cover" }];
  const queue = [...images];

  while (queue.length > 0) {
    const img = queue.shift()!;
    if (isLandscape(img)) {
      if (pages.length % 2 === 0) {
        const j = queue.findIndex((q) => !isLandscape(q));
        if (j >= 0) {
          const filler = queue.splice(j, 1)[0];
          pages.push({ kind: "image", img: filler, part: "whole" });
        } else {
          pages.push({ kind: "blank" });
        }
      }
      pages.push(
        { kind: "image", img, part: "left" },
        { kind: "image", img, part: "right" }
      );
    } else {
      pages.push({ kind: "image", img, part: "whole" });
    }
  }

  if (pages.length % 2 === 0) pages.push({ kind: "blank" });
  pages.push({ kind: "end" });
  return pages;
}

function buildLeaves(pages: Page[], mode: Mode): Leaf[] {
  if (mode === 1) return pages.map((p) => ({ front: p, back: null }));
  const leaves: Leaf[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    leaves.push({ front: pages[i], back: pages[i + 1] ?? null });
  }
  return leaves;
}

/* ---------- page faces ---------- */

function CoverPage() {
  return (
    <div
      className="relative h-full w-full bg-stone-900 text-stone-100"
      style={{ containerType: "inline-size" }}
    >
      <div className="absolute inset-[5%] border border-white/15" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-[10%] text-center">
        <span
          className="font-body uppercase text-white/60"
          style={{ fontSize: "max(10px, 2.4cqw)", letterSpacing: "0.35em" }}
        >
          Akim Oda, Ghana
        </span>
        <h2
          className="font-display leading-tight"
          style={{ fontSize: "max(26px, 9cqw)", marginTop: "6cqw" }}
        >
          Birym Valley <em className="italic">Lodge</em>
        </h2>
        <div
          className="bg-white/30"
          style={{ height: 1, width: "10cqw", margin: "6cqw 0" }}
        />
        <span
          className="font-body uppercase text-white/60"
          style={{ fontSize: "max(10px, 2.4cqw)", letterSpacing: "0.35em" }}
        >
          A look inside
        </span>
      </div>
      <span
        className="font-body absolute inset-x-0 text-center uppercase text-white/40"
        style={{
          bottom: "9cqw",
          fontSize: "max(9px, 2cqw)",
          letterSpacing: "0.3em",
        }}
      >
        Tap to open
      </span>
    </div>
  );
}

function EndPage() {
  return (
    <div
      className="relative h-full w-full bg-stone-900 text-stone-100"
      style={{ containerType: "inline-size" }}
    >
      <div className="absolute inset-[5%] border border-white/15" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-[12%] text-center">
        <span
          className="font-body uppercase text-white/60"
          style={{ fontSize: "max(10px, 2.4cqw)", letterSpacing: "0.35em" }}
        >
          Stay with us
        </span>
        <h2
          className="font-display leading-tight"
          style={{ fontSize: "max(22px, 7.5cqw)", marginTop: "5cqw" }}
        >
          Your room is <em className="italic">waiting</em>
        </h2>
        <p
          className="font-body text-white/60"
          style={{
            fontSize: "max(12px, 3cqw)",
            marginTop: "4cqw",
            lineHeight: 1.6,
          }}
        >
          Classic, Deluxe and Executive studios, plus one and two bedroom units
          in Akim Oda.
        </p>
        <Link
          href="/book"
          onClick={(e) => e.stopPropagation()}
          className="font-body border border-white/60 uppercase text-white transition-colors hover:bg-white hover:text-stone-900"
          style={{
            fontSize: "max(10px, 2.4cqw)",
            letterSpacing: "0.25em",
            padding: "max(10px, 2.6cqw) max(18px, 6cqw)",
            marginTop: "7cqw",
          }}
        >
          Book your stay
        </Link>
        <Link
          href="/contact"
          onClick={(e) => e.stopPropagation()}
          className="font-body uppercase text-white/60 underline-offset-4 hover:text-white hover:underline"
          style={{
            fontSize: "max(10px, 2.2cqw)",
            letterSpacing: "0.25em",
            marginTop: "5cqw",
          }}
        >
          Contact us
        </Link>
      </div>
    </div>
  );
}

function BlankPage() {
  return (
    <div
      className="relative h-full w-full"
      style={{ background: PAPER, containerType: "inline-size" }}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="bg-stone-400/60" style={{ height: 1, width: "8cqw" }} />
        <span
          className="font-display italic text-stone-400"
          style={{ fontSize: "max(12px, 4cqw)", margin: "4cqw 0" }}
        >
          Birym Valley Lodge
        </span>
        <div className="bg-stone-400/60" style={{ height: 1, width: "8cqw" }} />
      </div>
    </div>
  );
}

function ImagePage({
  img,
  part,
  mode,
}: {
  img: CatalogImage;
  part: "whole" | "left" | "right";
  mode: Mode;
}) {
  const ratio = img.width / img.height;
  const spanning = part !== "whole";

  // Close to the frame shape: fill the frame. Otherwise show the whole photo
  // over a blurred copy of itself so nothing gets cropped.
  const fillsFrame = spanning
    ? ratio >= 1.2 && ratio <= 1.95
    : ratio >= 0.6 && ratio <= 0.95;

  const sizes = spanning
    ? "(min-width: 900px) 1100px, 100vw"
    : mode === 2
      ? "(min-width: 900px) 550px, 100vw"
      : "(max-width: 420px) 100vw, 420px";

  const art = fillsFrame ? (
    <Image
      src={img.src}
      alt={img.alt}
      fill
      sizes={sizes}
      draggable={false}
      className="object-cover"
    />
  ) : (
    <>
      <Image
        src={img.src}
        alt=""
        aria-hidden
        fill
        sizes="160px"
        draggable={false}
        className="scale-125 object-cover opacity-70 blur-2xl"
      />
      <div className="absolute inset-[7%]">
        <Image
          src={img.src}
          alt={img.alt}
          fill
          sizes={sizes}
          draggable={false}
          className="object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
        />
      </div>
    </>
  );

  if (!spanning) return <div className="absolute inset-0">{art}</div>;

  // Each half of a spread shows half of one wide frame
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute top-0 h-full"
        style={{ width: "200%", left: part === "left" ? 0 : "-100%" }}
      >
        {art}
      </div>
    </div>
  );
}

function PageContent({
  page,
  near,
  mode,
}: {
  page: Page;
  near: boolean;
  mode: Mode;
}) {
  switch (page.kind) {
    case "cover":
      return <CoverPage />;
    case "end":
      return <EndPage />;
    case "blank":
      return <BlankPage />;
    case "image":
      // Only mount photos near the current spread, so they load as needed
      return near ? (
        <ImagePage img={page.img} part={page.part} mode={mode} />
      ) : null;
  }
}

function Face({
  page,
  near,
  mode,
  edge,
  back = false,
  radius,
  shade,
  onClick,
}: {
  page: Page | null;
  near: boolean;
  mode: Mode;
  edge: "left" | "right";
  back?: boolean;
  radius: string;
  shade: number;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="absolute inset-0 overflow-hidden"
      style={{
        background: PAPER,
        borderRadius: radius,
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transform: back ? "rotateY(180deg)" : undefined,
        cursor: "pointer",
      }}
    >
      {page && <PageContent page={page} near={near} mode={mode} />}

      {/* shading next to the spine */}
      <div
        className={`pointer-events-none absolute inset-y-0 w-[14%] from-black/25 via-black/5 to-transparent ${
          edge === "left" ? "left-0 bg-gradient-to-r" : "right-0 bg-gradient-to-l"
        }`}
      />

      {/* darkens the page as it turns */}
      <div
        className="flip-shade pointer-events-none absolute inset-0 bg-black"
        style={{ opacity: shade }}
      />
    </div>
  );
}

/* ---------- the book ---------- */

function Book({ images, mode }: { images: CatalogImage[]; mode: Mode }) {
  const pages = useMemo(() => buildPages(images, mode), [images, mode]);
  const leaves = useMemo(() => buildLeaves(pages, mode), [pages, mode]);
  const N = leaves.length;
  const maxFlipped = mode === 2 ? N : N - 1;

  const [flipped, setFlipped] = useState(0);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);

  const next = useCallback(
    () => setFlipped((f) => Math.min(maxFlipped, f + 1)),
    [maxFlipped]
  );
  const prev = useCallback(() => setFlipped((f) => Math.max(0, f - 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const atStart = flipped === 0;
  const atEnd = flipped === maxFlipped;

  // Closed book is centred on its single visible page
  const shift = mode === 2 ? (atStart ? -25 : atEnd ? 25 : 0) : 0;

  const bookWidth =
    mode === 2
      ? "min(100%, 1100px, max(560px, calc((100svh - 220px) * 1.5)))"
      : "min(100%, 420px, max(240px, calc((100svh - 300px) * 0.75)))";

  const label =
    mode === 2
      ? atStart
        ? "Cover"
        : atEnd
          ? "Back cover"
          : `Spread ${flipped} of ${N - 1}`
      : atStart
        ? "Cover"
        : atEnd
          ? "Back cover"
          : `Page ${flipped} of ${N - 2}`;

  return (
    <div className="select-none">
      <style>{CSS}</style>

      <div className="overflow-x-clip py-8">
        <div className="mx-auto" style={{ width: bookWidth }}>
          <div
            className="flip-shift relative"
            style={{ transform: `translateX(${shift}%)` }}
          >
            {/* soft shadow under the book */}
            <div
              aria-hidden
              className="flip-shadow pointer-events-none absolute -bottom-5 h-10 rounded-[50%] bg-black/60 blur-2xl"
              style={{
                left: mode === 2 && atStart ? "52%" : "4%",
                right: mode === 2 && atEnd ? "52%" : "4%",
              }}
            />

            <div
              className="relative"
              style={{
                aspectRatio: mode === 2 ? "3 / 2" : "3 / 4",
                perspective: mode === 2 ? "2400px" : "1800px",
                touchAction: "pan-y",
              }}
              onPointerDown={(e) => {
                startX.current = e.clientX;
                swiped.current = false;
              }}
              onPointerUp={(e) => {
                if (startX.current === null) return;
                const dx = e.clientX - startX.current;
                startX.current = null;
                if (Math.abs(dx) > 50) {
                  swiped.current = true;
                  if (dx < 0) next();
                  else prev();
                }
              }}
              onClickCapture={(e) => {
                if (swiped.current) {
                  e.stopPropagation();
                  swiped.current = false;
                }
              }}
            >
              {leaves.map((leaf, k) => {
                const isFlipped = k < flipped;
                const near = k >= flipped - 3 && k <= flipped + 3;
                return (
                  <div
                    key={k}
                    className="flip-leaf absolute top-0 h-full"
                    style={{
                      left: mode === 2 ? "50%" : 0,
                      width: mode === 2 ? "50%" : "100%",
                      transformOrigin: "left center",
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(-180deg)" : "rotateY(0deg)",
                      zIndex: isFlipped ? k : N - k,
                    }}
                  >
                    <Face
                      page={leaf.front}
                      near={near}
                      mode={mode}
                      edge="left"
                      radius={mode === 2 ? "0 6px 6px 0" : "6px"}
                      shade={isFlipped ? 0.45 : 0}
                      onClick={() => {
                        if (k === flipped) next();
                      }}
                    />
                    <Face
                      page={leaf.back}
                      near={near}
                      mode={mode}
                      edge="right"
                      back
                      radius="6px 0 0 6px"
                      shade={isFlipped ? 0 : 0.45}
                      onClick={() => {
                        if (k === flipped - 1) prev();
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* controls */}
      <div className="mt-6 flex flex-col items-center gap-6">
        <div className="flex items-center gap-6">
          <button
            onClick={prev}
            disabled={atStart}
            aria-label="Previous page"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="w-40 sm:w-72">
            <div className="h-0.5 w-full bg-white/15">
              <div
                className="h-0.5 bg-white transition-[width] duration-700"
                style={{ width: `${(flipped / maxFlipped) * 100}%` }}
              />
            </div>
            <p className="font-body mt-3 text-center text-[10px] uppercase tracking-[0.3em] text-white/50">
              {label}
            </p>
          </div>

          <button
            onClick={next}
            disabled={atEnd}
            aria-label="Next page"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {atEnd ? (
          <button
            onClick={() => setFlipped(0)}
            className="font-body flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/70 transition-colors hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Back to start
          </button>
        ) : (
          <p className="font-body text-xs text-white/40">
            {mode === 2
              ? "Click a page, drag, or use the arrow keys"
              : "Swipe or tap to turn the page"}
          </p>
        )}
      </div>
    </div>
  );
}

export function Flipbook({ images }: { images: CatalogImage[] }) {
  const mode = useSyncExternalStore<Mode | null>(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  if (mode === null) {
    return (
      <div className="mx-auto aspect-[3/4] w-full max-w-[420px] animate-pulse bg-white/5" />
    );
  }

  // key resets the book to the cover when the screen switches between modes
  return <Book key={mode} images={images} mode={mode} />;
}
