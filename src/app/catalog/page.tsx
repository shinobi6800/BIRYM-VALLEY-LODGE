import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { Flipbook } from "@/components/flipbook";
import { getCatalogImages } from "@/lib/catalog";

// Built once at deploy time, when the files in /public are available
export const dynamic = "force-static";

export const metadata = {
  title: "Gallery | The Birym Valley Lodge",
  description: "Flip through photos of The Birym Valley Lodge in Akim Oda.",
};

export default async function CatalogPage() {
  const images = await getCatalogImages();

  return (
    <>
      <NavBar />
      <main className="min-h-screen bg-stone-950 px-4 pb-24 pt-32 text-white sm:px-10">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-white/60">
            Gallery
          </span>
          <h1 className="font-display mt-3 text-3xl sm:text-5xl">
            A look <em className="italic">inside</em> the lodge
          </h1>
          <p className="font-body mt-4 text-sm text-white/60">
            Flip through the book to see the rooms and the lodge.
          </p>
        </div>

        {images.length > 0 ? (
          <Flipbook images={images} />
        ) : (
          <p className="font-body text-center text-sm text-white/60">
            Photos are coming soon.
          </p>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
