-- Run once in the SQL Editor of a dedicated Meterwise Supabase project.
-- All service tables are protected by RLS and have no browser-role policies.

create table if not exists public.workload_reports (
  id uuid primary key default gen_random_uuid(),
  share_token text not null unique check (length(share_token) >= 40),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.workload_reports(id) on delete cascade,
  email text not null check (length(email) <= 254),
  email_normalized text not null check (length(email_normalized) <= 254),
  company text check (length(company) <= 160),
  role text check (length(role) <= 120),
  spend_range text check (spend_range in ('under-1k', '1k-5k', '5k-20k', '20k-plus', 'prefer-not-to-say')),
  wants_price_alert boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.leads add column if not exists wants_price_alert boolean not null default false;

create unique index if not exists leads_report_email_unique
  on public.leads (report_id, email_normalized);

create table if not exists public.ai_ip_limits (
  ip_hash text not null,
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (ip_hash, window_start)
);

create table if not exists public.ai_daily_budget (
  day_utc date primary key,
  reserved_usd numeric(10, 4) not null default 0 check (reserved_usd >= 0 and reserved_usd <= 5),
  request_count integer not null default 0 check (request_count >= 0)
);

create table if not exists public.ai_request_reservations (
  id uuid primary key default gen_random_uuid(),
  day_utc date not null,
  ip_hash text not null,
  reserved_usd numeric(10, 4) not null check (reserved_usd > 0),
  created_at timestamptz not null default now()
);

alter table public.workload_reports enable row level security;
alter table public.leads enable row level security;
alter table public.ai_ip_limits enable row level security;
alter table public.ai_daily_budget enable row level security;
alter table public.ai_request_reservations enable row level security;

revoke all on table public.workload_reports, public.leads, public.ai_ip_limits,
  public.ai_daily_budget, public.ai_request_reservations from anon, authenticated;
grant select, insert, update, delete on table public.workload_reports, public.leads,
  public.ai_ip_limits, public.ai_daily_budget, public.ai_request_reservations to service_role;

create or replace function public.reserve_public_request(p_ip_hash text, p_ip_limit integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from statement_timestamp()) / 900) * 900);
  v_count integer;
begin
  if p_ip_hash is null or length(p_ip_hash) < 32 or p_ip_limit < 1 then
    return false;
  end if;

  insert into public.ai_ip_limits (ip_hash, window_start, request_count)
  values (p_ip_hash, v_window, 1)
  on conflict (ip_hash, window_start) do update
    set request_count = public.ai_ip_limits.request_count + 1
    where public.ai_ip_limits.request_count < p_ip_limit
  returning request_count into v_count;

  return found;
end;
$$;

create or replace function public.reserve_ai_request(
  p_ip_hash text,
  p_ip_limit integer,
  p_reservation_usd numeric,
  p_daily_cap_usd numeric
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from statement_timestamp()) / 900) * 900);
  v_day date := (statement_timestamp() at time zone 'UTC')::date;
  v_count integer;
  v_reservation_id uuid;
begin
  if p_ip_hash is null or length(p_ip_hash) < 32 or p_ip_limit < 1
    or p_reservation_usd <= 0 or p_daily_cap_usd <= 0 or p_reservation_usd > p_daily_cap_usd then
    return jsonb_build_object('allowed', false, 'reason', 'invalid');
  end if;

  insert into public.ai_ip_limits (ip_hash, window_start, request_count)
  values (p_ip_hash, v_window, 1)
  on conflict (ip_hash, window_start) do update
    set request_count = public.ai_ip_limits.request_count + 1
    where public.ai_ip_limits.request_count < p_ip_limit
  returning request_count into v_count;

  if not found then
    return jsonb_build_object('allowed', false, 'reason', 'rate_limit');
  end if;

  insert into public.ai_daily_budget (day_utc, reserved_usd, request_count)
  values (v_day, p_reservation_usd, 1)
  on conflict (day_utc) do update
    set reserved_usd = public.ai_daily_budget.reserved_usd + excluded.reserved_usd,
        request_count = public.ai_daily_budget.request_count + 1
    where public.ai_daily_budget.reserved_usd + excluded.reserved_usd <= p_daily_cap_usd
  returning request_count into v_count;

  if not found then
    return jsonb_build_object('allowed', false, 'reason', 'daily_cap');
  end if;

  insert into public.ai_request_reservations (day_utc, ip_hash, reserved_usd)
  values (v_day, p_ip_hash, p_reservation_usd)
  returning id into v_reservation_id;

  return jsonb_build_object('allowed', true, 'reservation_id', v_reservation_id, 'day_utc', v_day);
end;
$$;

revoke all on function public.reserve_public_request(text, integer) from public, anon, authenticated;
revoke all on function public.reserve_ai_request(text, integer, numeric, numeric) from public, anon, authenticated;
grant execute on function public.reserve_public_request(text, integer) to service_role;
grant execute on function public.reserve_ai_request(text, integer, numeric, numeric) to service_role;
