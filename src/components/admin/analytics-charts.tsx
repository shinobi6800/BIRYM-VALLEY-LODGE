// src/components/admin/analytics-charts.tsx
"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

type TimeSeriesPoint = { period: string; count: number };
type UnitPopularity = { name: string; bookings: number };

const STONE = "#57534e";
const STONE_LIGHT = "#d6d3d1";

export function BookingsOverTimeChart({
  weekly,
  monthly,
  yearly,
}: {
  weekly: TimeSeriesPoint[];
  monthly: TimeSeriesPoint[];
  yearly: TimeSeriesPoint[];
}) {
  const [granularity, setGranularity] = useState<"week" | "month" | "year">(
    "month"
  );

  const data =
    granularity === "week" ? weekly : granularity === "month" ? monthly : yearly;

  return (
    <div className="border border-stone-200 bg-white p-6">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="font-display text-lg text-stone-900">
          Bookings over time
        </h3>
        <div className="flex gap-1 border border-stone-200">
          {(["week", "month", "year"] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGranularity(g)}
              className={`font-body px-3 py-1.5 text-xs uppercase tracking-wide transition-colors ${
                granularity === g
                  ? "bg-stone-900 text-white"
                  : "text-stone-500 hover:bg-stone-50"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <p className="font-body py-8 text-center text-sm text-stone-400">
          Not enough data yet.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={STONE_LIGHT} vertical={false} />
            <XAxis
              dataKey="period"
              tick={{ fontSize: 11, fill: STONE }}
              axisLine={{ stroke: STONE_LIGHT }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: STONE }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ borderRadius: 0, borderColor: STONE_LIGHT, fontSize: 12 }}
            />
            <Bar dataKey="count" fill={STONE} radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function PopularUnitsChart({ data }: { data: UnitPopularity[] }) {
  const colors = ["#1c1917", "#78716c", "#d6d3d1"];

  return (
    <div className="border border-stone-200 bg-white p-6">
      <h3 className="font-display mb-6 text-lg text-stone-900">
        Most booked unit type
      </h3>
      {data.length === 0 ? (
        <p className="font-body py-8 text-center text-sm text-stone-400">
          No bookings yet.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={STONE_LIGHT} horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: STONE }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 12, fill: "#1c1917" }}
              axisLine={false}
              tickLine={false}
              width={90}
            />
            <Tooltip contentStyle={{ borderRadius: 0, borderColor: STONE_LIGHT, fontSize: 12 }} />
            <Bar dataKey="bookings" radius={[0, 2, 2, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={colors[i % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}