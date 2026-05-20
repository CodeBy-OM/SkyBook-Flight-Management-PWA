-- 003_rpc_functions.sql

-- ─────────────────────────────────────────────────────────────────────
-- RPC: reserve_seat
-- Atomically reserves a seat and creates the booking record.
-- Returns the new booking UUID, or raises an exception on conflict.
-- ─────────────────────────────────────────────────────────────────────
create or replace function public.reserve_seat(
  p_seat_id     uuid,
  p_flight_id   uuid,
  p_user_id     uuid,
  p_total_price numeric,
  p_pnr_code    text
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_booking_id uuid;
  v_available  boolean;
begin
  -- Lock the seat row to prevent concurrent reservations
  select is_available
    into v_available
    from public.seats
   where id = p_seat_id
     and flight_id = p_flight_id
   for update;

  if not found then
    raise exception 'Seat not found for this flight';
  end if;

  if not v_available then
    raise exception 'Seat is no longer available';
  end if;

  -- Mark seat as unavailable
  update public.seats
     set is_available = false
   where id = p_seat_id;

  -- Create booking
  insert into public.bookings (user_id, flight_id, seat_id, total_price, pnr_code)
  values (p_user_id, p_flight_id, p_seat_id, p_total_price, p_pnr_code)
  returning id into v_booking_id;

  return v_booking_id;
end;
$$;

-- ─────────────────────────────────────────────────────────────────────
-- RPC: cancel_booking
-- Atomically cancels a booking and frees the seat.
-- Enforces the 2-hour pre-departure rule at the DB level.
-- ─────────────────────────────────────────────────────────────────────
create or replace function public.cancel_booking(
  p_booking_id uuid
)
returns void
language plpgsql
security definer
as $$
declare
  v_flight_id   uuid;
  v_seat_id     uuid;
  v_departs_at  timestamptz;
  v_user_id     uuid;
  v_status      text;
begin
  -- Fetch booking details
  select b.flight_id, b.seat_id, b.user_id, b.status, f.departs_at
    into v_flight_id, v_seat_id, v_user_id, v_status, v_departs_at
    from public.bookings b
    join public.flights f on f.id = b.flight_id
   where b.id = p_booking_id
   for update;

  if not found then
    raise exception 'Booking not found';
  end if;

  -- Ownership check (RLS covers SELECT, but we double-check here)
  if v_user_id <> auth.uid() then
    raise exception 'Not authorised to cancel this booking';
  end if;

  if v_status = 'cancelled' then
    raise exception 'Booking is already cancelled';
  end if;

  -- 2-hour rule: block cancellations within 2 hours of departure
  if now() >= (v_departs_at - interval '2 hours') then
    raise exception 'Cancellations are not allowed within 2 hours of departure';
  end if;

  -- Update booking status
  update public.bookings
     set status = 'cancelled'
   where id = p_booking_id;

  -- Free the seat
  update public.seats
     set is_available = true
   where id = v_seat_id;
end;
$$;

-- Grant execute to authenticated users
grant execute on function public.reserve_seat  to authenticated;
grant execute on function public.cancel_booking to authenticated;
