import { getUnitTypeSummaries } from "@/lib/units-server";
import { UnitCarouselClient } from "./unit-carousel-client";

export async function UnitCarousel() {
  const types = await getUnitTypeSummaries();

  if (types.length === 0) {
    return (
      <p className="font-body text-sm text-stone-500">
        Units are being updated. Please check back shortly or contact us to
        book.
      </p>
    );
  }

  return <UnitCarouselClient types={types} />;
}
