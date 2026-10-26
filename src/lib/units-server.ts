// src/lib/units-server.ts
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { UNIT_TYPES, type UnitTypeSummary } from "@/lib/units";

export async function getUnitTypeSummaries(): Promise<UnitTypeSummary[]> {
  await connection(); // always render fresh so rate/availability edits show up immediately

  const supabase = createServiceClient();
  const { data } = await supabase
    .from("units")
    .select("unit_type, nightly_rate")
    .eq("is_active", true);

  const units = data ?? [];

  return UNIT_TYPES.flatMap((t) => {
    const ofType = units.filter((u) => u.unit_type === t.value);
    if (ofType.length === 0) return [];
    const rate = Math.min(...ofType.map((u) => Number(u.nightly_rate)));
    return [{ ...t, rate }];
  });
}