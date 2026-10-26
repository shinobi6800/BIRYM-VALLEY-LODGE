// src/lib/units.ts
export type UnitTypeInfo = {
  value: string;
  label: string;
  blurb: string;
  capacity: number;
  image: string | null; // file in /public, e.g. "/IMG_7901.PNG"; null shows a placeholder
};

export type UnitTypeSummary = UnitTypeInfo & { rate: number };

export const UNIT_TYPES: UnitTypeInfo[] = [
  {
    value: "classic_studio",
    label: "Classic Studio",
    blurb: "A self-contained studio with everything within reach.",
    capacity: 2,
    image: "/IMG_7901.PNG",
  },
  {
    value: "deluxe_studio",
    label: "Deluxe Studio",
    blurb: "A step up in comfort, in a self-contained studio.",
    capacity: 2,
    image: "/IMG_7850.PNG",
  },
  {
    value: "executive_studio",
    label: "Executive Studio",
    blurb: "Executive room with a private balcony.",
    capacity: 2,
    image: "/IMG_7883.PNG",
  },
  {
    value: "one_bedroom",
    label: "One Bedroom",
    blurb: "Separate bedroom, kitchenette and living room.",
    capacity: 3,
    image: "/IMG_7870.PNG",
  },
  {
    value: "two_bedroom",
    label: "Two Bedroom",
    blurb: "Two bedrooms with a living room and kitchenette.",
    capacity: 5,
    image: "/IMG_7884.PNG",
  },
];

export const UNIT_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  UNIT_TYPES.map((t) => [t.value, t.label])
);

export function capacityFor(unitType: string) {
  return UNIT_TYPES.find((t) => t.value === unitType)?.capacity ?? 2;
}