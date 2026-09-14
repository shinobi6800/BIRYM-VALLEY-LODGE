# Birym Valley Lodge

A booking website and admin management system for Birym Valley Lodge, a self-catering apartment lodge located in Akim Oda, Ghana. The site allows guests to browse and book Studio, 1-Bedroom, and 2-Bedroom units, and gives lodge staff a dashboard to manage bookings, track revenue, and monitor unit availability.

## Overview

The project consists of two main parts:

- **Public site** — a marketing landing page, a booking flow, a location page with directions, and a contact form that routes messages to the lodge's WhatsApp.
- **Admin dashboard** — an authenticated area for lodge staff to view and manage bookings, add or deactivate units, record walk-in/phone bookings, and review basic analytics.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Server Components and Server Actions)
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui (Base UI primitives)
- **Database & Auth:** Supabase (Postgres, Row Level Security, Supabase Auth)
- **Payments:** Paystack (mobile money and card, Ghana)
- **Charts:** Recharts
- **Icons:** Lucide

## Features

### Public Site

- **Landing page** with a full-bleed hero, a brand statement section, an animated unit carousel, an amenities section, and a location teaser, styled after a luxury hospitality aesthetic (Four Seasons–inspired).
- **Booking flow** (`/book`) — guests select a unit type, pick check-in/check-out dates on a calendar, enter their details, and are redirected to Paystack for payment. A live order summary is shown on desktop; a sticky summary bar is shown on mobile.
- **Booking confirmation** (`/book/confirm`) — verifies the Paystack transaction server-side before marking a booking as confirmed, and records payment channel, network, and paid-at details.
- **Location page** (`/location`) — displays the lodge's address, an embedded Google Map, and a direct "Open in Google Maps" link for turn-by-turn directions.
- **Contact page** (`/contact`) — a form that opens a pre-filled WhatsApp message to the lodge's front desk number, so guests can reach staff directly without email.
- **Responsive navigation** with a collapsible mobile menu.

### Booking Logic

- Bookings are stored with `pending`, `confirmed`, `cancelled`, and `completed` statuses.
- A Postgres exclusion constraint on the `bookings` table prevents any two overlapping reservations from existing for the same unit, enforced at the database level regardless of which part of the app creates the booking.
- If Paystack is not configured (no secret key set), the booking flow still completes and creates a `pending` booking, so the site is fully testable before payment processing is connected.

### Admin Dashboard (`/admin`)

- **Authentication** — protected by Supabase Auth. Access is enforced in three layers: Next.js `proxy.ts` (fast redirect at the network boundary), a server-side check in the dashboard layout, and a `requireAdmin()` guard inside every mutating Server Action, so protection does not depend on any single layer.
- **Overview stats** — check-ins today, check-outs today, current occupancy, and revenue for the current month.
- **Needs attention** — a list of any confirmed booking whose checkout date has arrived, with a dialog to either extend the stay (recalculates the new checkout date and adds the additional nights to the total) or mark the guest as checked out.
- **Insights** — average stay length, count of returning guests (matched by email and phone), a bookings-over-time chart with weekly/monthly/yearly views, and a chart of the most-booked unit type.
- **Bookings table** — every booking with guest contact details, unit, dates, amount, and an inline status selector.
- **Manual booking entry** — a dialog for adding walk-in or phone bookings directly, using the same double-booking protection as the online flow.
- **Transactions table** — paid bookings with payment channel, mobile money network, mobile money number, date paid, and the Paystack reference.
- **Unit inventory** — units grouped by type, with the ability to activate/deactivate a unit (removing it from public availability without deleting its history) and add new units with a name and nightly rate.

## Data Model

Three core tables in Supabase/Postgres:

- **`units`** — `unit_type` (studio / one_bedroom / two_bedroom), name, description, capacity, nightly rate, images, active flag.
- **`customers`** — full name, email, phone. A new row is created per booking rather than a persistent guest account, since guests check out without registering.
- **`bookings`** — links a unit and a customer, with check-in/check-out dates, status, total amount, Paystack reference, payment channel, mobile money network/number, and paid-at timestamp.

Row Level Security is enabled on all three tables. Anonymous (public) requests may insert customers and bookings and read active units only, which is what the public booking flow requires. All other reads and writes are restricted to the service role, used exclusively from trusted server-side code.

## Security

- Admin routes are protected at three independent layers (proxy, layout, and per-action guard), so a failure in one layer does not expose the dashboard.
- The Supabase service role key is used only in server-only files and is never exposed to the client.
- Sensitive environment variables (`SUPABASE_SERVICE_ROLE_KEY`, `PAYSTACK_SECRET_KEY`) are kept out of version control via `.gitignore`.
- `robots.txt` and response headers discourage indexing and iframe embedding of the admin area.

## Environment Variables

The following variables are required in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
PAYSTACK_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=
```

`PAYSTACK_SECRET_KEY` may be left blank during development; the booking flow will skip the payment step and create a pending booking instead of failing.

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`. The admin dashboard is available at `/admin` and requires a user created in the Supabase project's Authentication panel.

## Project Structure

```
src/
  app/
    page.tsx                  Landing page
    book/                     Booking flow, confirmation, and server actions
    contact/                  Contact page with WhatsApp handoff
    location/                 Location page with embedded map
    admin/
      login/                  Admin login page
      (dashboard)/            Protected dashboard layout and page
      actions.ts              Server actions for all admin mutations
  components/
    nav-bar.tsx                Site navigation
    site-footer.tsx            Site footer
    unit-carousel.tsx           Animated unit showcase
    admin/                     Dashboard-specific components (dialogs, charts, alerts)
  lib/
    supabase/                  Browser, server, service-role, and middleware Supabase clients
proxy.ts                       Route protection for /admin
```

## Status

The public site and booking flow are functional end to end, including database-level double-booking protection. The admin dashboard supports full booking, unit, and analytics management. Paystack integration is implemented and verified server-side on callback, pending live credentials from the client. Real property photography is in progress and being added to replace placeholder imagery.