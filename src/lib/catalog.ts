import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export type CatalogImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

// Files in /public that never go in the book (lowercase)
const EXCLUDED = new Set([
  "next.svg",
  "window.svg",
  "vercel.svg",
  "globe.svg",
  "file.svg",
  "robots.txt",
]);

const EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"]);

// Filenames listed here are forced to the front of the book, in this order
const FIRST: string[] = [];

export async function getCatalogImages(): Promise<CatalogImage[]> {
  const dir = path.join(process.cwd(), "public");
  const entries = await fs.readdir(dir, { withFileTypes: true });

  const names = entries
    .filter((e) => e.isFile())
    .map((e) => e.name)
    .filter(
      (n) =>
        !EXCLUDED.has(n.toLowerCase()) &&
        EXTENSIONS.has(path.extname(n).toLowerCase())
    );

  names.sort((a, b) => {
    const ia = FIRST.indexOf(a);
    const ib = FIRST.indexOf(b);
    if (ia !== -1 || ib !== -1) {
      return (
        (ia === -1 ? Number.MAX_SAFE_INTEGER : ia) -
        (ib === -1 ? Number.MAX_SAFE_INTEGER : ib)
      );
    }
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
  });

  const measured = await Promise.all(
    names.map(async (name) => {
      try {
        const meta = await sharp(path.join(dir, name)).metadata();
        let width = meta.width ?? 0;
        let height = meta.height ?? 0;
        // EXIF orientations 5-8 are rotated 90 degrees
        if ((meta.orientation ?? 1) >= 5) [width, height] = [height, width];
        if (!width || !height) return null;
        return { name, width, height };
      } catch {
        return null;
      }
    })
  );

  return measured
    .filter((m): m is NonNullable<typeof m> => m !== null)
    .map((m, i) => ({
      src: encodeURI(`/${m.name}`),
      width: m.width,
      height: m.height,
      alt: `Birym Valley Lodge, photo ${i + 1}`,
    }));
}
