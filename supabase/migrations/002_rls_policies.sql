-- 002_rls_policies.sql
-- Enable RLS on all tables
alter table public.flights     enable row level security;
alter table public.seats       enable row level security;
alter table public.bookings    enable row level security;
alter table public.passengers  enable row level security;
alter table public.reschedules enable row level security;

-- FLIGHTS: readable by everyone (search), no direct writes by users
create policy "flights_select_all" on public.flights
  for select using (true);

-- SEATS: readable by everyone (seat map), only system can write
create policy "seats_select_all" on public.seats
  for select using (true);

-- BOOKINGS: users can only see their own
create policy "bookings_select_own" on public.bookings
  for select using (auth.uid() = user_id);

create policy "bookings_insert_own" on public.bookings
  for insert with check (auth.uid() = user_id);

create policy "bookings_update_own" on public.bookings
  for update using (auth.uid() = user_id);

-- PASSENGERS: users can only see passengers from their own bookings
create policy "passengers_select_own" on public.passengers
  for select using (
    booking_id in (
      select id from public.bookings where user_id = auth.uid()
    )
  );

create policy "passengers_insert_own" on public.passengers
  for insert with check (
    booking_id in (
      select id from public.bookings where user_id = auth.uid()
    )
  );

-- RESCHEDULES: users can only see their own
create policy "reschedules_select_own" on public.reschedules
  for select using (
    booking_id in (
      select id from public.bookings where user_id = auth.uid()
    )
  );

create policy "reschedules_insert_own" on public.reschedules
  for insert with check (
    booking_id in (
      select id from public.bookings where user_id = auth.uid()
    )
  );
