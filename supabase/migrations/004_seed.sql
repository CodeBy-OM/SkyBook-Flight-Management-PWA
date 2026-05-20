-- 004_seed.sql
-- Seed: 8 flights across 4 routes with full seat maps

-- ── Helpers ─────────────────────────────────────────────────────────
-- We use fixed UUIDs so the seed is idempotent.

-- ── FLIGHTS ─────────────────────────────────────────────────────────

insert into public.flights (id, flight_no, origin, destination, departs_at, arrives_at, aircraft_type, status, base_price)
values
  -- Route 1: DEL → BOM (2 flights)
  ('11111111-0001-0001-0001-000000000001', 'SB101', 'DEL', 'BOM',
   now() + interval '2 days 6 hours',
   now() + interval '2 days 8 hours 15 minutes',
   'Airbus A320', 'scheduled', 4500),

  ('11111111-0001-0001-0001-000000000002', 'SB102', 'DEL', 'BOM',
   now() + interval '2 days 14 hours',
   now() + interval '2 days 16 hours 15 minutes',
   'Boeing 737', 'scheduled', 5200),

  -- Route 2: BOM → BLR (2 flights)
  ('11111111-0002-0002-0002-000000000003', 'SB201', 'BOM', 'BLR',
   now() + interval '3 days 7 hours',
   now() + interval '3 days 8 hours 30 minutes',
   'Airbus A321', 'scheduled', 3800),

  ('11111111-0002-0002-0002-000000000004', 'SB202', 'BOM', 'BLR',
   now() + interval '3 days 18 hours',
   now() + interval '3 days 19 hours 30 minutes',
   'ATR 72', 'scheduled', 3200),

  -- Route 3: DEL → MAA (2 flights)
  ('11111111-0003-0003-0003-000000000005', 'SB301', 'DEL', 'MAA',
   now() + interval '4 days 9 hours',
   now() + interval '4 days 11 hours 45 minutes',
   'Boeing 777', 'scheduled', 6800),

  ('11111111-0003-0003-0003-000000000006', 'SB302', 'DEL', 'MAA',
   now() + interval '4 days 20 hours',
   now() + interval '4 days 22 hours 45 minutes',
   'Airbus A320', 'scheduled', 6200),

  -- Route 4: BLR → DEL (2 flights)
  ('11111111-0004-0004-0004-000000000007', 'SB401', 'BLR', 'DEL',
   now() + interval '5 days 5 hours',
   now() + interval '5 days 7 hours 50 minutes',
   'Airbus A320neo', 'scheduled', 5500),

  ('11111111-0004-0004-0004-000000000008', 'SB402', 'BLR', 'DEL',
   now() + interval '5 days 16 hours',
   now() + interval '5 days 18 hours 50 minutes',
   'Boeing 737 MAX', 'scheduled', 4900)

on conflict (id) do nothing;

-- ── SEAT MAP GENERATOR ───────────────────────────────────────────────
-- For each flight, generate:
--   First:    rows 1-2,  seats A-F  (12 seats, extra_fee = 5000)
--   Business: rows 3-6,  seats A-F  (24 seats, extra_fee = 2500)
--   Economy:  rows 7-30, seats A-F  (144 seats, extra_fee = 0)

do $$
declare
  v_flight_id   uuid;
  v_row         int;
  v_col         text;
  v_class       text;
  v_extra_fee   numeric;
  flight_ids    uuid[] := array[
    '11111111-0001-0001-0001-000000000001',
    '11111111-0001-0001-0001-000000000002',
    '11111111-0002-0002-0002-000000000003',
    '11111111-0002-0002-0002-000000000004',
    '11111111-0003-0003-0003-000000000005',
    '11111111-0003-0003-0003-000000000006',
    '11111111-0004-0004-0004-000000000007',
    '11111111-0004-0004-0004-000000000008'
  ];
  cols          text[] := array['A','B','C','D','E','F'];
begin
  foreach v_flight_id in array flight_ids loop
    foreach v_col in array cols loop

      -- First class rows 1-2
      for v_row in 1..2 loop
        insert into public.seats (flight_id, seat_number, class, is_available, extra_fee)
        values (v_flight_id, v_row::text || v_col, 'first', true, 5000)
        on conflict (flight_id, seat_number) do nothing;
      end loop;

      -- Business rows 3-6
      for v_row in 3..6 loop
        insert into public.seats (flight_id, seat_number, class, is_available, extra_fee)
        values (v_flight_id, v_row::text || v_col, 'business', true, 2500)
        on conflict (flight_id, seat_number) do nothing;
      end loop;

      -- Economy rows 7-30
      for v_row in 7..30 loop
        insert into public.seats (flight_id, seat_number, class, is_available, extra_fee)
        values (v_flight_id, v_row::text || v_col, 'economy', true, 0)
        on conflict (flight_id, seat_number) do nothing;
      end loop;

    end loop;
  end loop;
end $$;

-- Mark a handful of seats as occupied to make the UI interesting
update public.seats
   set is_available = false
 where flight_id = '11111111-0001-0001-0001-000000000001'
   and seat_number in ('7A','7B','8C','9D','10E','11F','3A','3B','1A');

update public.seats
   set is_available = false
 where flight_id = '11111111-0002-0002-0002-000000000003'
   and seat_number in ('7C','8A','9B','15D','20F','4A','4B','2A','2B');
