# ✈️ SkyBook — Flight Management PWA

A full-featured Flight Management web app built with **Next.js 14**, **Supabase**, **Zustand**, and **Tailwind CSS**. Passengers can search flights, select seats on an interactive map, book, reschedule, and cancel — all in a beautiful, responsive PWA.

---

## 🚀 Live Demo

> Deploy to Vercel — see setup instructions below.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend & API | Next.js 14 (App Router) |
| Database & Auth | Supabase (PostgreSQL + Auth + Realtime) |
| State Management | Zustand with `persist` middleware |
| Styling | Tailwind CSS |
| PWA | next-pwa |

---

## 📦 Local Setup

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd flight-app
npm install
```

### 2. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_rpc_functions.sql`
   - `supabase/migrations/004_seed.sql`
3. Enable **Realtime** for the `seats` table:
   - Go to Database → Replication → enable `seats` table

### 3. Environment Variables

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials from **Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

### 4. Run Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🧪 Test Account

After running the seed, register a test account via the app UI or Supabase dashboard:

| Field | Value |
|-------|-------|
| Email | test@skybook.app |
| Password | Test@1234 |

---

## 🗄️ Zustand Store Design

### `useFlightStore`

Manages the entire booking journey state:

```ts
{
  searchQuery        // Active origin/dest/date/pax/class
  selectedFlight     // Chosen flight object
  selectedSeat       // Chosen seat object
  currentStep        // 'search' | 'results' | 'seat' | 'details' | 'confirmation'
  optimisticSeatId   // Seat marked selected before Supabase confirms
}
```

**Persistence**: `searchQuery`, `selectedFlight`, `selectedSeat`, `currentStep` are saved to `localStorage` so users can resume after closing the tab.

**Security**: `passengerData` (which would contain `passport_no`) is **never persisted** — excluded via `partialize`. The passport field is only held in React component state.

### `useUserStore`

Manages auth session and cached bookings:

```ts
{
  session         // Supabase Session object
  cachedBookings  // Bookings cached for offline use
}
```

**Persistence**: Only `{ access_token, refresh_token }` is persisted — not the full session or booking details.

### Reset Actions

Both stores expose a `reset()` action triggered:
- On logout (resets both stores)
- On booking cancellation (resets `useFlightStore`)

---

## 🗂️ Database Schema

```
flights       → 8 seeded flights across 4 routes
seats         → Full A–F seat map per flight (rows 1–30)
bookings      → Linked to user, flight, seat; has PNR
passengers    → One per booking; holds personal details
reschedules   → Tracks flight changes with fee
```

### Key DB Constraints

- **RLS on all tables** — users can only access their own data
- **`reserve_seat` RPC** — uses `SELECT ... FOR UPDATE` to prevent double-booking race conditions
- **`cancel_booking` RPC** — enforces the 2-hour pre-departure cancellation rule at DB level with an explicit `RAISE EXCEPTION`

---

## ✅ Feature Checklist

- [x] Flight search with origin, destination, date, class, passengers
- [x] Results listing with price, duration, class
- [x] Interactive seat map (economy / business / first class zones)
- [x] Supabase Realtime — seats update live across browsers
- [x] Booking form with passenger details
- [x] PNR generation and confirmation page
- [x] My Bookings page with status badges
- [x] Reschedule flow (pick alternative flight, fee diff charged)
- [x] Cancel booking with 2-hour rule enforcement
- [x] Confirmation dialogs for destructive actions
- [x] Zustand store with `partialize` (passport number excluded)
- [x] Optimistic seat selection
- [x] Store reset on cancel/logout
- [x] PWA: manifest, service worker, offline fallback, install banner
- [x] Fully responsive (mobile, tablet, desktop)
- [x] TypeScript throughout

---

## 🌐 Vercel Deployment

```bash
npm i -g vercel
vercel
```

Add your environment variables in the Vercel dashboard under **Settings → Environment Variables**.

---

## 🔮 What I'd Do With More Time

- Add multi-passenger booking (one seat per passenger)
- Email confirmation via Resend/Sendgrid
- PDF e-ticket download
- Admin dashboard for flight management
- Payment integration (Razorpay)
- Comprehensive test suite (Vitest + Playwright)
- Push notifications for flight status changes
