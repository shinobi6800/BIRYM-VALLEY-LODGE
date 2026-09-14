// src/components/site-footer.tsx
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
            <li>Contact Us</li>
          </ul>
        </div>
        <div>
          <h4 className="font-body mb-4 text-xs uppercase tracking-[0.2em] text-stone-900">
            Stay
          </h4>
          <ul className="font-body space-y-2 text-sm text-stone-500">
            <li>Studio</li>
            <li>1 Bedroom</li>
            <li>2 Bedroom</li>
          </ul>
        </div>
        <div>
          <h4 className="font-body mb-4 text-xs uppercase tracking-[0.2em] text-stone-900">
            Location
          </h4>
          <p className="font-body text-sm text-stone-500">Akim Oda, Ghana</p>
        </div>
        <div>
          <h4 className="font-body mb-4 text-xs uppercase tracking-[0.2em] text-stone-900">
            Follow
          </h4>
          <p className="font-body text-sm text-stone-500">Instagram</p>
        </div>
      </div>
      <p className="font-body mx-auto mt-16 max-w-7xl text-xs text-stone-400">
        © {new Date().getFullYear()} Birym Valley Lodge. All rights reserved.
      </p>
    </footer>
  );
}