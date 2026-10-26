// src/app/admin/(dashboard)/page.tsx
export const dynamic = "force-dynamic";
export const revalidate = 0;

import {
  DoorOpen,
  LogOut as CheckOutIcon,
  Building2,
  Banknote,
  Moon,
  Repeat2,
} from "lucide-react";
import { createServiceClient } from "@/lib/supabase/service";
import { addUnit, toggleUnitActive } from "../actions";
import { UNIT_TYPES, UNIT_TYPE_LABELS } from "@/lib/units";
import { ManualBookingDialog } from "@/components/admin/manual-booking-dialog";
import { BookingStatusSelect } from "@/components/admin/booking-status-select";
import { DepartureAlert } from "@/components/admin/departure-alert";
import {
  BookingsOverTimeChart,
  PopularUnitsChart,
} from "@/components/admin/analytics-charts";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-stone-200/70 bg-white p-5 shadow-sm">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-stone-900/5">
        <Icon className="h-5 w-5 text-stone-700" strokeWidth={1.75} />
      </div>
      <div>
        <div className="text-xs font-medium tracking-wide text-stone-500">
          {label}
        </div>
        <div className="mt-0.5 text-xl font-semibold text-stone-900">
          {value}
        </div>
      </div>
    </div>
  );
}

export default async function AdminDashboard() {
  const supabase = createServiceClient();

  const { data: bookingsData } = await supabase
    .from("bookings")
    .select(
      "*, customers(full_name, email, phone), units(name, unit_type, nightly_rate, room_number)"
    )
    .order("check_in", { ascending: true });

  const { data: unitsData } = await supabase
    .from("units")
    .select("*")
    .order("unit_type", { ascending: true });

  const bookings = bookingsData ?? [];
  const units = unitsData ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const thisMonth = today.slice(0, 7);

  const checkInsToday = bookings.filter(
    (b) => b.check_in === today && b.status !== "cancelled"
  ).length;
  const checkOutsToday = bookings.filter(
    (b) => b.check_out === today && b.status !== "cancelled"
  ).length;

  const occupiedBookings = bookings.filter(
    (b) => b.status === "confirmed" && b.check_in <= today && b.check_out > today
  );
  const occupiedNow = occupiedBookings.length;
  const occupiedUnitIds = new Set(occupiedBookings.map((b) => b.unit_id));

  const revenueThisMonth = bookings
    .filter(
      (b) => b.status === "confirmed" && b.created_at?.slice(0, 7) === thisMonth
    )
    .reduce((sum, b) => sum + Number(b.total_amount), 0);
  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const transactions = bookings.filter(
    (b) => b.status === "confirmed" && b.paystack_ref
  );

  const unitsByType = UNIT_TYPES.map((t) => ({
    type: t.value,
    label: t.label,
    items: units
      .filter((u) => u.unit_type === t.value)
      .sort((a, b) => Number(a.room_number) - Number(b.room_number)),
  }));

  const departures = bookings.filter(
    (b) => b.status === "confirmed" && b.check_out <= today
  );

  // Average stay length
  const nightsList = bookings.map((b) => {
    const inD = new Date(b.check_in);
    const outD = new Date(b.check_out);
    return Math.round((outD.getTime() - inD.getTime()) / 86_400_000);
  });
  const avgStay = nightsList.length
    ? (nightsList.reduce((a, c) => a + c, 0) / nightsList.length).toFixed(1)
    : "0";

  // Popular unit types
  const unitTypeCounts: Record<string, number> = {};
  bookings.forEach((b) => {
    const type = b.units?.unit_type ?? "unknown";
    unitTypeCounts[type] = (unitTypeCounts[type] ?? 0) + 1;
  });
  const popularUnitsData = Object.entries(unitTypeCounts).map(
    ([type, count]) => ({
      name: UNIT_TYPE_LABELS[type] ?? type,
      bookings: count,
    })
  );

  // Bookings over time, bucketed by week / month / year
  function bucketKey(dateStr: string, granularity: "week" | "month" | "year") {
    const d = new Date(dateStr);
    if (granularity === "year") return String(d.getFullYear());
    if (granularity === "month")
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const firstJan = new Date(d.getFullYear(), 0, 1);
    const days = Math.floor((d.getTime() - firstJan.getTime()) / 86_400_000);
    const week = Math.ceil((days + firstJan.getDay() + 1) / 7);
    return `${d.getFullYear()}-W${week}`;
  }

  function buildSeries(granularity: "week" | "month" | "year") {
    const counts: Record<string, number> = {};
    bookings.forEach((b) => {
      const key = bucketKey(b.created_at ?? b.check_in, granularity);
      counts[key] = (counts[key] ?? 0) + 1;
    });
    return Object.entries(counts)
      .sort(([a], [b2]) => a.localeCompare(b2))
      .map(([period, count]) => ({ period, count }));
  }

  const weeklySeries = buildSeries("week");
  const monthlySeries = buildSeries("month");
  const yearlySeries = buildSeries("year");

  // Returning customers, matched by email + phone
  const customerCounts: Record<string, number> = {};
  bookings.forEach((b) => {
    if (!b.customers) return;
    const key = `${(b.customers.email ?? "").toLowerCase().trim()}|${(b.customers.phone ?? "").trim()}`;
    customerCounts[key] = (customerCounts[key] ?? 0) + 1;
  });
  const returningCustomersCount = Object.values(customerCounts).filter(
    (c) => c > 1
  ).length;

  return (
    <div className="flex flex-col gap-10">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Check-ins today" value={checkInsToday} icon={DoorOpen} />
        <StatCard
          label="Check-outs today"
          value={checkOutsToday}
          icon={CheckOutIcon}
        />
        <StatCard
          label="Occupied now"
          value={`${occupiedNow} / ${units.filter((u) => u.is_active).length}`}
          icon={Building2}
        />
        <StatCard
          label="Revenue this month"
          value={`GHS ${revenueThisMonth.toLocaleString()}`}
          icon={Banknote}
        />
      </div>

      {pendingCount > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm text-amber-800">
          <span className="font-medium">{pendingCount}</span> booking
          {pendingCount > 1 ? "s" : ""} awaiting payment confirmation.
        </div>
      )}

      {departures.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-stone-900">
            Needs attention
          </h2>
          <div className="flex flex-col gap-3">
            {departures.map((b) => (
              <DepartureAlert key={b.id} booking={b} />
            ))}
          </div>
        </section>
      )}

      {/* Analytics */}
      <section>
        <h2 className="mb-5 text-lg font-semibold text-stone-900">Insights</h2>
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-2">
          <StatCard label="Average stay" value={`${avgStay} nights`} icon={Moon} />
          <StatCard
            label="Returning guests"
            value={returningCustomersCount}
            icon={Repeat2}
          />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
          <BookingsOverTimeChart
            weekly={weeklySeries}
            monthly={monthlySeries}
            yearly={yearlySeries}
          />
          <PopularUnitsChart data={popularUnitsData} />
        </div>
      </section>

      {/* Bookings */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-stone-900">Bookings</h2>
          <ManualBookingDialog units={units} />
        </div>
        <div className="overflow-x-auto rounded-xl border border-stone-200/70 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-100 text-xs font-medium tracking-wide text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Guest</th>
                <th className="px-5 py-3.5">Contact</th>
                <th className="px-5 py-3.5">Unit</th>
                <th className="px-5 py-3.5">Check-in</th>
                <th className="px-5 py-3.5">Check-out</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr
                  key={b.id}
                  className="border-b border-stone-50 last:border-0 hover:bg-stone-50/60"
                >
                  <td className="px-5 py-3.5 font-medium text-stone-900">
                    {b.customers?.full_name}
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">
                    <div>{b.customers?.email}</div>
                    <div className="text-stone-400">{b.customers?.phone}</div>
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">
                    {b.units?.name ?? "—"}
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">
                    {formatDate(b.check_in)}
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">
                    {formatDate(b.check_out)}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-stone-900">
                    GHS {Number(b.total_amount).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <BookingStatusSelect bookingId={b.id} status={b.status} />
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-stone-400"
                  >
                    No bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Transactions */}
      <section>
        <h2 className="mb-5 text-lg font-semibold text-stone-900">
          Transactions
        </h2>
        <div className="overflow-x-auto rounded-xl border border-stone-200/70 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-100 text-xs font-medium tracking-wide text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Channel</th>
                <th className="px-5 py-3.5">Network</th>
                <th className="px-5 py-3.5">Momo number</th>
                <th className="px-5 py-3.5">Date paid</th>
                <th className="px-5 py-3.5">Reference</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-stone-50 last:border-0 hover:bg-stone-50/60"
                >
                  <td className="px-5 py-3.5 font-medium text-stone-900">
                    {t.customers?.full_name}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-stone-900">
                    GHS {Number(t.total_amount).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 capitalize text-stone-600">
                    {t.payment_channel?.replace("_", " ") ?? "—"}
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">
                    {t.momo_network ?? "—"}
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">
                    {t.momo_number ?? "—"}
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">
                    {t.paid_at ? formatDate(t.paid_at) : "—"}
                  </td>
                  <td className="px-5 py-3.5 text-stone-400">
                    {t.paystack_ref}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-stone-400"
                  >
                    No paid transactions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Unit inventory */}
      <section>
        <h2 className="mb-5 text-lg font-semibold text-stone-900">
          Unit inventory
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {unitsByType.map((group) => (
            <div
              key={group.type}
              className="rounded-xl border border-stone-200/70 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex items-baseline justify-between">
                <h3 className="text-base font-semibold text-stone-900">
                  {group.label}
                </h3>
                <span className="text-xs text-stone-500">
                  {group.items.filter((u) => u.is_active).length} active
                </span>
              </div>

              <ul className="flex flex-col gap-2.5">
                {group.items.map((u) => (
                  <li
                    key={u.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span
                      className={`flex items-center gap-2 ${
                        u.is_active
                          ? "text-stone-800"
                          : "text-stone-400 line-through"
                      }`}
                    >
                      Room {u.room_number}
                      {occupiedUnitIds.has(u.id) && (
                        <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700 no-underline">
                          Occupied
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="text-xs text-stone-400">
                        GHS {Number(u.nightly_rate).toLocaleString()}
                      </span>
                      <form
                        action={async () => {
                          "use server";
                          await toggleUnitActive(u.id, !u.is_active);
                        }}
                      >
                        <button className="text-xs font-medium text-stone-500 hover:text-stone-900">
                          {u.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </form>
                    </span>
                  </li>
                ))}
                {group.items.length === 0 && (
                  <li className="text-sm text-stone-400">No rooms yet.</li>
                )}
              </ul>

              <form
                action={addUnit}
                className="mt-4 flex flex-col gap-2 border-t border-stone-100 pt-4"
              >
                <input type="hidden" name="unit_type" value={group.type} />
                <input
                  name="room_number"
                  placeholder="Room number"
                  required
                  className="rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
                />
                <input
                  name="nightly_rate"
                  type="number"
                  placeholder="Rate (GHS)"
                  defaultValue={group.items[0]?.nightly_rate ?? undefined}
                  required
                  className="rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
                />
                <button className="rounded-lg bg-stone-900 py-2 text-xs font-medium text-white hover:bg-stone-700">
                  Add room
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}