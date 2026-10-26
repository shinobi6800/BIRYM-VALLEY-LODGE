// src/components/site-footer.tsx
import Link from "next/link";
import { UNIT_TYPES } from "@/lib/units";

const INSTAGRAM_URL = "https://www.instagram.com/birym_valleylodge";

export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white px-6 py-16 sm:px-10">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-10 sm:grid-cols-4">
        <div>
          <h4 className="font-body mb-4 text-xs uppercase tracking-[0.2em] text-stone-900">
            About
          </h4>
          <ul className="font-body space-y-2 text-sm text-stone-500">
            <li>Our Story</li>
            <li>
              <Link
                href="/contact"
                className="transition-colors hover:text-stone-900"
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-body mb-4 text-xs uppercase tracking-[0.2em] text-stone-900">
            Stay
          </h4>
          <ul className="font-body space-y-2 text-sm text-stone-500">
            {UNIT_TYPES.map((t) => (
              <li key={t.value}>
                <Link
                  href={`/book?unit=${t.value}`}
                  className="transition-colors hover:text-stone-900"
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-body mb-4 text-xs uppercase tracking-[0.2em] text-stone-900">
            Location
          </h4>
          <Link
            href="/location"
            className="font-body text-sm text-stone-500 transition-colors hover:text-stone-900"
          >
            Akim Oda, Ghana
          </Link>
        </div>

        <div>
          <h4 className="font-body mb-4 text-xs uppercase tracking-[0.2em] text-stone-900">
            Follow
          </h4>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-sm text-stone-500 transition-colors hover:text-stone-900"
          >
            Instagram
          </a>
        </div>
      </div>
      <p className="font-body mx-auto mt-16 max-w-7xl text-xs text-stone-400">
        © {new Date().getFullYear()} Birym Valley Lodge. All rights reserved.
      </p>
    </footer>
  );
}