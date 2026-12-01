-- ============================================================
-- Casa Umbral — Migration 001: Core Schema
-- Extensions, tables, indexes, RLS, Storage, functions
-- ============================================================

-- ── Extensions ──
create extension if not exists btree_gist with schema extensions;

-- ============================================================
-- TABLES
-- ============================================================

-- ── dining_tables ──
create table public.dining_tables (
  id           bigint generated always as identity primary key,
  code         text not null unique,
  area         text not null check (area in ('salon', 'terraza')),
  capacity     int not null check (capacity in (2, 4, 6)),
  floor_status text not null default 'libre' check (floor_status in ('libre', 'ocupada', 'pendiente_preparacion')),
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);

create index idx_dining_tables_area on public.dining_tables (area);
create index idx_dining_tables_active on public.dining_tables (is_active) where is_active;

-- ── service_periods ──
create table public.service_periods (
  id              bigint generated always as identity primary key,
  weekday         int not null check (weekday between 1 and 7),
  kind            text not null check (kind in ('almuerzo', 'cena')),
  opens_at        time not null,
  closes_at       time not null,
  last_seating_at time not null,
  turn_minutes    int not null default 105,
  prep_minutes    int not null default 15,
  unique (weekday, kind)
);

-- ── blocks ──
create table public.blocks (
  id         bigint generated always as identity primary key,
  scope      text not null check (scope in ('restaurante', 'area', 'mesa')),
  area       text check (area in ('salon', 'terraza')),
  table_id   bigint references public.dining_tables(id) on delete cascade,
  during     tstzrange not null,
  reason     text not null default '',
  created_at timestamptz not null default now(),
  constraint blocks_scope_valid_check check (
    (scope = 'mesa' and table_id is not null) or
    (scope = 'area' and area is not null) or
    (scope = 'restaurante')
  )
);

create index idx_blocks_table_id on public.blocks (table_id);
create index idx_blocks_during on public.blocks using gist (during);

-- ── settings (single row) ──
create table public.settings (
  id                        int primary key default 1 check (id = 1),
  min_advance_minutes       int not null default 120,
  max_advance_days          int not null default 60,
  arrival_tolerance_minutes int not null default 15,
  change_cutoff_minutes     int not null default 120,
  manual_confirm_over       int not null default 6,
  max_party_online          int not null default 12,
  restaurant_name           text not null default 'Casa Umbral',
  restaurant_phone          text,
  restaurant_address        text,
  restaurant_whatsapp       text,
  updated_at                timestamptz not null default now()
);

-- ── customers ──
create table public.customers (
  id         bigint generated always as identity primary key,
  name       text not null,
  phone_e164 text not null unique,
  email      text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_customers_phone on public.customers (phone_e164);

-- ── reservations ──
create table public.reservations (
  id                  bigint generated always as identity primary key,
  code                text not null unique,
  customer_id         bigint references public.customers(id) on delete set null,
  guest_name          text not null,
  guest_phone         text not null,
  guest_email         text,
  party_size          int not null check (party_size >= 1 and party_size <= 20),
  area_preference     text check (area_preference is null or area_preference in ('salon', 'terraza')),
  service             text not null check (service in ('almuerzo', 'cena')),
  starts_at           timestamptz not null,
  ends_at             timestamptz not null,
  status              text not null default 'pendiente'
    check (status in ('pendiente', 'confirmada', 'sentada', 'finalizada', 'cancelada', 'no_presentado')),
  channel             text not null default 'web'
    check (channel in ('web', 'whatsapp', 'telefono', 'instagram', 'presencial')),
  notes               text check (char_length(notes) <= 300),
  needs_manual_review boolean not null default false,
  idempotency_key     text unique,
  created_by          uuid references auth.users(id),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index idx_reservations_customer on public.reservations (customer_id);
create index idx_reservations_status on public.reservations (status);
create index idx_reservations_starts on public.reservations (starts_at);
create index idx_reservations_code on public.reservations (code);
create index idx_reservations_date_service on public.reservations (starts_at, service);

-- ── reservation_tables (exclusion constraint for concurrency) ──
create table public.reservation_tables (
  reservation_id  bigint not null references public.reservations(id) on delete cascade,
  table_id        bigint not null references public.dining_tables(id),
  occupied_during tstzrange not null,
  active          boolean not null default true,
  primary key (reservation_id, table_id),
  constraint no_overlap_per_table
    exclude using gist (table_id with =, occupied_during with &&) where (active)
);

create index idx_reservation_tables_table on public.reservation_tables (table_id);

-- ── reservation_events ──
create table public.reservation_events (
  id             bigint generated always as identity primary key,
  reservation_id bigint not null references public.reservations(id) on delete cascade,
  old_status     text,
  new_status     text not null,
  changed_by     uuid references auth.users(id),
  notes          text,
  created_at     timestamptz not null default now()
);

create index idx_reservation_events_reservation on public.reservation_events (reservation_id);

-- ── waitlist ──
create table public.waitlist (
  id             bigint generated always as identity primary key,
  name           text not null,
  phone_e164     text not null,
  party_size     int not null check (party_size >= 1),
  date           date not null,
  preferred_time time,
  notes          text,
  status         text not null default 'activa'
    check (status in ('activa', 'contactada', 'convertida', 'descartada')),
  created_at     timestamptz not null default now()
);

create index idx_waitlist_date on public.waitlist (date);
create index idx_waitlist_status on public.waitlist (status);

-- ── menu_categories ──
create table public.menu_categories (
  id         bigint generated always as identity primary key,
  name       text not null,
  slug       text not null unique,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── dishes ──
create table public.dishes (
  id           bigint generated always as identity primary key,
  category_id  bigint not null references public.menu_categories(id) on delete restrict,
  name         text not null,
  description  text,
  price_bs     numeric(10, 2) not null,
  photo_path   text,
  availability text not null default 'disponible'
    check (availability in ('disponible', 'agotado_hoy', 'no_disponible_temporalmente')),
  sold_out_on  date,
  is_featured  boolean not null default false,
  is_visible   boolean not null default true,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index idx_dishes_category on public.dishes (category_id);
create index idx_dishes_visible on public.dishes (is_visible, sort_order);
create index idx_dishes_featured on public.dishes (is_featured) where is_featured;

-- ── staff_profiles ──
create table public.staff_profiles (
  user_id              uuid primary key references auth.users(id) on delete cascade,
  full_name            text not null,
  role                 text not null check (role in ('admin_general', 'admin_menu_reservas')),
  is_active            boolean not null default true,
  must_change_password boolean not null default true,
  created_at           timestamptz not null default now()
);


-- ============================================================
-- ROW LEVEL SECURITY (Denegado por defecto salvo menú visible)
-- ============================================================

alter table public.dining_tables enable row level security;
alter table public.service_periods enable row level security;
alter table public.blocks enable row level security;
alter table public.settings enable row level security;
alter table public.customers enable row level security;
alter table public.reservations enable row level security;
alter table public.reservation_tables enable row level security;
alter table public.reservation_events enable row level security;
alter table public.waitlist enable row level security;
alter table public.menu_categories enable row level security;
alter table public.dishes enable row level security;
alter table public.staff_profiles enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

-- Única lectura pública: menú visible para anon/authenticated
grant select on public.menu_categories to anon, authenticated;
grant select on public.dishes to anon, authenticated;

create policy "anon_read_visible_categories"
  on public.menu_categories for select to anon, authenticated
  using (is_visible = true);

create policy "anon_read_visible_dishes"
  on public.dishes for select to anon, authenticated
  using (is_visible = true);


-- ============================================================
-- STORAGE BUCKET: dish-photos (público solo lectura, máx 5 MB)
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dish-photos',
  'dish-photos',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "public_read_dish_photos"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'dish-photos');


-- ============================================================
-- FUNCTIONS (search_path = '', SECURITY INVOKER, service_role only)
-- ============================================================

-- ── Generate reservation code (CU- + 6 chars sin ambigüedad 0/O/1/I) ──
create or replace function public.generate_reservation_code()
returns text
language plpgsql
set search_path = ''
as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text;
  i int;
begin
  loop
    v_code := 'CU-';
    for i in 1..6 loop
      v_code := v_code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    end loop;
    if not exists (select 1 from public.reservations r where r.code = v_code) then
      return v_code;
    end if;
  end loop;
end;
$$;

revoke execute on function public.generate_reservation_code() from public, anon, authenticated;
grant execute on function public.generate_reservation_code() to service_role;


-- ── Get available slots ──
create or replace function public.get_available_slots(
  p_date date,
  p_party_size int,
  p_service text,
  p_area_preference text default null
)
returns table (
  slot_time timestamptz,
  table_id bigint,
  table_code text,
  table_area text,
  table_capacity int
)
language plpgsql
set search_path = ''
as $$
declare
  v_weekday int;
  v_period record;
  v_settings record;
  v_slot time;
  v_slot_ts timestamptz;
  v_end_ts timestamptz;
  v_turn int;
  v_prep int;
  v_now timestamptz;
  v_min_advance interval;
  v_target_capacity int;
begin
  v_now := now();
  v_weekday := extract(isodow from p_date);

  if v_weekday = 1 then
    return;
  end if;

  select s.min_advance_minutes, s.max_advance_days, s.manual_confirm_over, s.max_party_online
    into v_settings
    from public.settings s
    where s.id = 1;

  if p_party_size < 1 or p_party_size > v_settings.max_party_online then
    return;
  end if;

  v_min_advance := (v_settings.min_advance_minutes || ' minutes')::interval;

  if p_date < (v_now at time zone 'America/La_Paz')::date then
    return;
  end if;

  if p_date > ((v_now at time zone 'America/La_Paz')::date + v_settings.max_advance_days) then
    return;
  end if;

  select sp.*
    into v_period
    from public.service_periods sp
    where sp.weekday = v_weekday
      and sp.kind = p_service;

  if not found then
    return;
  end if;

  v_turn := v_period.turn_minutes;
  v_prep := v_period.prep_minutes;

  -- Para > manual_confirm_over (7-12), no se exige mesa única automática:
  -- las franjas válidas quedan abiertas para revisión manual salvo bloqueo total.
  v_slot := v_period.opens_at;
  while v_slot <= v_period.last_seating_at loop
    v_slot_ts := (p_date || ' ' || v_slot::text)::timestamp at time zone 'America/La_Paz';
    v_end_ts := v_slot_ts + (v_turn || ' minutes')::interval;

    if v_slot_ts >= v_now + v_min_advance then
      if p_party_size > v_settings.manual_confirm_over then
        -- Verificar que el restaurante o área preferida no estén bloqueados totalmente
        if not exists (
          select 1
          from public.blocks b
          where (
            b.scope = 'restaurante'
            or (p_area_preference is not null and b.scope = 'area' and b.area = p_area_preference)
          )
          and b.during && tstzrange(v_slot_ts, v_end_ts + (v_prep || ' minutes')::interval)
        ) then
          return query
            select
              v_slot_ts,
              0::bigint,
              'MANUAL'::text,
              coalesce(p_area_preference, 'salon')::text,
              p_party_size;
        end if;
      else
        return query
          select
            v_slot_ts,
            dt.id,
            dt.code,
            dt.area,
            dt.capacity
          from public.dining_tables dt
          where dt.is_active = true
            and dt.capacity >= p_party_size
            and (p_area_preference is null or dt.area = p_area_preference)
            and not exists (
              select 1
              from public.reservation_tables rt
              where rt.table_id = dt.id
                and rt.active = true
                and rt.occupied_during && tstzrange(v_slot_ts, v_end_ts + (v_prep || ' minutes')::interval)
            )
            and not exists (
              select 1
              from public.blocks b
              where (
                (b.scope = 'mesa' and b.table_id = dt.id)
                or (b.scope = 'area' and b.area = dt.area)
                or (b.scope = 'restaurante')
              )
              and b.during && tstzrange(v_slot_ts, v_end_ts + (v_prep || ' minutes')::interval)
            )
          order by dt.capacity asc, dt.code asc
          limit 1;
      end if;
    end if;

    v_slot := v_slot + interval '30 minutes';
  end loop;
end;
$$;

revoke execute on function public.get_available_slots(date, int, text, text) from public, anon, authenticated;
grant execute on function public.get_available_slots(date, int, text, text) to service_role;


-- ── Create reservation (atomic with exclusion_violation retry loop) ──
create or replace function public.create_reservation(
  p_guest_name text,
  p_guest_phone text,
  p_guest_email text,
  p_party_size int,
  p_area_preference text,
  p_service text,
  p_starts_at timestamptz,
  p_notes text,
  p_idempotency_key text,
  p_channel text default 'web',
  p_created_by uuid default null
)
returns table (
  reservation_id bigint,
  reservation_code text,
  reservation_status text,
  assigned_table_code text,
  assigned_table_area text,
  error_code text,
  error_message text
)
language plpgsql
set search_path = ''
as $$
declare
  v_settings record;
  v_period record;
  v_weekday int;
  v_local_time time;
  v_code text;
  v_customer_id bigint;
  v_res_id bigint;
  v_end_ts timestamptz;
  v_turn int;
  v_prep int;
  v_table record;
  v_assigned_code text := null;
  v_assigned_area text := null;
  v_assigned boolean := false;
  v_status text;
  v_needs_review boolean := false;
  v_existing record;
  v_occupied tstzrange;
  v_active_count int;
begin
  -- Idempotencia por doble clic
  if p_idempotency_key is not null then
    select r.id, r.code, r.status, dt.code as table_code, dt.area as table_area
      into v_existing
      from public.reservations r
      left join public.reservation_tables rt on rt.reservation_id = r.id and rt.active = true
      left join public.dining_tables dt on dt.id = rt.table_id
      where r.idempotency_key = p_idempotency_key
      limit 1;
    if found then
      return query select
        v_existing.id,
        v_existing.code,
        v_existing.status,
        v_existing.table_code,
        v_existing.table_area,
        null::text,
        null::text;
      return;
    end if;
  end if;

  select * into v_settings from public.settings where id = 1;

  if p_party_size < 1 or p_party_size > v_settings.max_party_online then
    return query select null::bigint, null::text, null::text, null::text, null::text,
      'INVALID_PARTY_SIZE'::text,
      ('La cantidad de personas debe ser entre 1 y ' || v_settings.max_party_online)::text;
    return;
  end if;

  v_weekday := extract(isodow from p_starts_at at time zone 'America/La_Paz');
  if v_weekday = 1 then
    return query select null::bigint, null::text, null::text, null::text, null::text,
      'MONDAY_CLOSED'::text, 'El restaurante no abre los lunes.'::text;
    return;
  end if;

  if p_starts_at < now() + (v_settings.min_advance_minutes || ' minutes')::interval then
    return query select null::bigint, null::text, null::text, null::text, null::text,
      'TOO_SOON'::text,
      ('Las reservas requieren al menos ' || v_settings.min_advance_minutes || ' minutos de anticipación.')::text;
    return;
  end if;

  if p_starts_at > now() + (v_settings.max_advance_days || ' days')::interval then
    return query select null::bigint, null::text, null::text, null::text, null::text,
      'TOO_FAR'::text,
      ('Solo se aceptan reservas hasta ' || v_settings.max_advance_days || ' días de anticipación.')::text;
    return;
  end if;

  select * into v_period
    from public.service_periods sp
    where sp.weekday = v_weekday and sp.kind = p_service;
  if not found then
    return query select null::bigint, null::text, null::text, null::text, null::text,
      'NO_SERVICE'::text, 'No hay servicio en ese horario.'::text;
    return;
  end if;

  v_local_time := (p_starts_at at time zone 'America/La_Paz')::time;
  if v_local_time < v_period.opens_at or v_local_time > v_period.last_seating_at then
    return query select null::bigint, null::text, null::text, null::text, null::text,
      'OUTSIDE_HOURS'::text, 'El horario elegido está fuera del turno de servicio.'::text;
    return;
  end if;

  v_turn := v_period.turn_minutes;
  v_prep := v_period.prep_minutes;
  v_end_ts := p_starts_at + (v_turn || ' minutes')::interval;
  v_occupied := tstzrange(p_starts_at, v_end_ts + (v_prep || ' minutes')::interval);

  -- Máximo 3 reservas activas futuras por celular
  select count(*) into v_active_count
    from public.reservations r
    where r.guest_phone = p_guest_phone
      and r.status in ('pendiente', 'confirmada')
      and r.starts_at > now();
  if v_active_count >= 3 then
    return query select null::bigint, null::text, null::text, null::text, null::text,
      'MAX_ACTIVE'::text, 'No se pudo completar la reserva porque ya alcanzó el límite de reservas activas.'::text;
    return;
  end if;

  -- Bloqueo general o de área preferida
  if exists (
    select 1 from public.blocks b
    where (
      b.scope = 'restaurante'
      or (p_area_preference is not null and b.scope = 'area' and b.area = p_area_preference)
    )
    and b.during && v_occupied
  ) then
    return query select null::bigint, null::text, null::text, null::text, null::text,
      'NO_AVAILABILITY'::text, 'No hay disponibilidad para ese horario y ambiente.'::text;
    return;
  end if;

  if p_party_size > v_settings.manual_confirm_over then
    v_needs_review := true;
    v_status := 'pendiente';
  else
    v_status := 'confirmada';
  end if;

  -- Upsert de cliente sin sobrescribir el nombre existente
  insert into public.customers (name, phone_e164, email)
    values (p_guest_name, p_guest_phone, p_guest_email)
    on conflict (phone_e164) do update set
      email = coalesce(nullif(excluded.email, ''), public.customers.email)
    returning id into v_customer_id;

  v_code := public.generate_reservation_code();

  insert into public.reservations (
    code, customer_id, guest_name, guest_phone, guest_email,
    party_size, area_preference, service, starts_at, ends_at,
    status, channel, notes, needs_manual_review, idempotency_key, created_by
  ) values (
    v_code, v_customer_id, p_guest_name, p_guest_phone, p_guest_email,
    p_party_size, p_area_preference, p_service, p_starts_at, v_end_ts,
    v_status, p_channel, p_notes, v_needs_review, p_idempotency_key, p_created_by
  ) returning id into v_res_id;

  -- Asignación atómica de mesa para <= manual_confirm_over
  if not v_needs_review then
    for v_table in
      select dt.id, dt.code, dt.area, dt.capacity
      from public.dining_tables dt
      where dt.is_active = true
        and dt.capacity >= p_party_size
        and (p_area_preference is null or dt.area = p_area_preference)
        and not exists (
          select 1 from public.reservation_tables rt
          where rt.table_id = dt.id and rt.active = true
            and rt.occupied_during && v_occupied
        )
        and not exists (
          select 1 from public.blocks b
          where (
            (b.scope = 'mesa' and b.table_id = dt.id)
            or (b.scope = 'area' and b.area = dt.area)
            or (b.scope = 'restaurante')
          ) and b.during && v_occupied
        )
      order by dt.capacity asc, dt.code asc
    loop
      begin
        insert into public.reservation_tables (reservation_id, table_id, occupied_during, active)
          values (v_res_id, v_table.id, v_occupied, true);
        v_assigned := true;
        v_assigned_code := v_table.code;
        v_assigned_area := v_table.area;
        exit;
      exception when exclusion_violation then
        -- Otro usuario ganó esta mesa en el mismo instante: probar la siguiente candidata
        continue;
      end;
    end loop;

    if not v_assigned then
      -- Sin mesa disponible: eliminar reserva sin confirmar y devolver sin disponibilidad
      delete from public.reservations where id = v_res_id;
      return query select null::bigint, null::text, null::text, null::text, null::text,
        'NO_AVAILABILITY'::text, 'No hay mesas disponibles para ese horario. Por favor elige otro horario o únete a la lista de espera.'::text;
      return;
    end if;
  end if;

  insert into public.reservation_events (reservation_id, old_status, new_status, changed_by, notes)
    values (v_res_id, null, v_status, p_created_by,
      case when v_needs_review then 'Requiere revisión manual' else 'Creada automáticamente' end);

  return query select
    v_res_id,
    v_code,
    v_status,
    v_assigned_code,
    v_assigned_area,
    null::text,
    null::text;
end;
$$;

revoke execute on function public.create_reservation(text, text, text, int, text, text, timestamptz, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.create_reservation(text, text, text, int, text, text, timestamptz, text, text, text, uuid) to service_role;


-- ── Transition reservation status ──
create or replace function public.transition_reservation(
  p_reservation_id bigint,
  p_new_status text,
  p_changed_by uuid default null,
  p_notes text default null,
  p_table_id bigint default null
)
returns table (
  success boolean,
  error_message text
)
language plpgsql
set search_path = ''
as $$
declare
  v_current record;
  v_valid boolean := false;
begin
  select * into v_current from public.reservations r where r.id = p_reservation_id for update;

  if not found then
    return query select false, 'Reserva no encontrada.'::text;
    return;
  end if;

  v_valid := case v_current.status
    when 'pendiente'   then p_new_status in ('confirmada', 'cancelada')
    when 'confirmada'  then p_new_status in ('sentada', 'cancelada', 'no_presentado')
    when 'sentada'     then p_new_status in ('finalizada')
    else false
  end;

  if not v_valid then
    return query select false,
      ('No se puede cambiar de "' || v_current.status || '" a "' || p_new_status || '".')::text;
    return;
  end if;

  update public.reservations
    set status = p_new_status, updated_at = now()
    where id = p_reservation_id;

  -- Actualizar estado físico de todas las mesas asociadas
  if p_new_status = 'sentada' then
    update public.dining_tables dt
      set floor_status = 'ocupada'
      where dt.id = p_table_id
         or exists (
           select 1 from public.reservation_tables rt
           where rt.reservation_id = p_reservation_id
             and rt.active = true
             and rt.table_id = dt.id
         );
  end if;

  if p_new_status = 'finalizada' then
    update public.dining_tables dt
      set floor_status = 'pendiente_preparacion'
      where dt.id = p_table_id
         or exists (
           select 1 from public.reservation_tables rt
           where rt.reservation_id = p_reservation_id
             and rt.active = true
             and rt.table_id = dt.id
         );
  end if;

  if p_new_status in ('cancelada', 'no_presentado', 'finalizada') then
    update public.reservation_tables
      set active = false
      where reservation_id = p_reservation_id;
  end if;

  insert into public.reservation_events (reservation_id, old_status, new_status, changed_by, notes)
    values (p_reservation_id, v_current.status, p_new_status, p_changed_by, p_notes);

  return query select true, null::text;
end;
$$;

revoke execute on function public.transition_reservation(bigint, text, uuid, text, bigint) from public, anon, authenticated;
grant execute on function public.transition_reservation(bigint, text, uuid, text, bigint) to service_role;


-- ── Change reservation (public facing — validates code + phone + cutoff) ──
create or replace function public.change_reservation(
  p_code text,
  p_phone text,
  p_starts_at timestamptz,
  p_party_size int,
  p_service text,
  p_area_preference text default null,
  p_notes text default null
)
returns table (
  success boolean,
  new_status text,
  assigned_table_code text,
  assigned_table_area text,
  error_message text
)
language plpgsql
set search_path = ''
as $$
declare
  v_res record;
  v_settings record;
  v_period record;
  v_weekday int;
  v_local_time time;
  v_end_ts timestamptz;
  v_occupied tstzrange;
  v_needs_review boolean := false;
  v_next_status text;
  v_table record;
  v_assigned boolean := false;
  v_assigned_code text := null;
  v_assigned_area text := null;
begin
  select * into v_settings from public.settings where id = 1;

  select * into v_res
    from public.reservations r
    where r.code = p_code and r.guest_phone = p_phone
    for update;

  if not found then
    return query select false, null::text, null::text, null::text, 'No se encontró la reserva con esos datos.'::text;
    return;
  end if;

  if v_res.status not in ('pendiente', 'confirmada') then
    return query select false, null::text, null::text, null::text, 'La reserva no puede modificarse en su estado actual.'::text;
    return;
  end if;

  if v_res.starts_at < now() + (v_settings.change_cutoff_minutes || ' minutes')::interval then
    return query select false, null::text, null::text, null::text,
      ('Los cambios deben comunicarse con al menos ' || v_settings.change_cutoff_minutes || ' minutos de anticipación. Por favor contacte al restaurante por WhatsApp.')::text;
    return;
  end if;

  if p_party_size < 1 or p_party_size > v_settings.max_party_online then
    return query select false, null::text, null::text, null::text,
      ('La cantidad de personas debe ser entre 1 y ' || v_settings.max_party_online)::text;
    return;
  end if;

  v_weekday := extract(isodow from p_starts_at at time zone 'America/La_Paz');
  if v_weekday = 1 then
    return query select false, null::text, null::text, null::text, 'El restaurante permanece cerrado los lunes.'::text;
    return;
  end if;

  if p_starts_at < now() + (v_settings.min_advance_minutes || ' minutes')::interval then
    return query select false, null::text, null::text, null::text,
      ('El nuevo horario requiere al menos ' || v_settings.min_advance_minutes || ' minutos de anticipación.')::text;
    return;
  end if;

  if p_starts_at > now() + (v_settings.max_advance_days || ' days')::interval then
    return query select false, null::text, null::text, null::text,
      ('Solo se aceptan reservas hasta ' || v_settings.max_advance_days || ' días de anticipación.')::text;
    return;
  end if;

  select * into v_period
    from public.service_periods sp
    where sp.weekday = v_weekday and sp.kind = p_service;
  if not found then
    return query select false, null::text, null::text, null::text, 'No hay servicio en ese horario.'::text;
    return;
  end if;

  v_local_time := (p_starts_at at time zone 'America/La_Paz')::time;
  if v_local_time < v_period.opens_at or v_local_time > v_period.last_seating_at then
    return query select false, null::text, null::text, null::text, 'El horario elegido está fuera del turno de servicio.'::text;
    return;
  end if;

  v_end_ts := p_starts_at + (v_period.turn_minutes || ' minutes')::interval;
  v_occupied := tstzrange(p_starts_at, v_end_ts + (v_period.prep_minutes || ' minutes')::interval);

  if exists (
    select 1 from public.blocks b
    where (
      b.scope = 'restaurante'
      or (p_area_preference is not null and b.scope = 'area' and b.area = p_area_preference)
    )
    and b.during && v_occupied
  ) then
    return query select false, null::text, null::text, null::text, 'No hay disponibilidad para ese horario y ambiente.'::text;
    return;
  end if;

  if p_party_size > v_settings.manual_confirm_over then
    v_needs_review := true;
    v_next_status := 'pendiente';
  else
    v_next_status := 'confirmada';
  end if;

  -- Liberar temporalmente asignaciones previas dentro de una subtransacción segura
  begin
    update public.reservation_tables
      set active = false
      where reservation_id = v_res.id;

    if not v_needs_review then
      for v_table in
        select dt.id, dt.code, dt.area, dt.capacity
        from public.dining_tables dt
        where dt.is_active = true
          and dt.capacity >= p_party_size
          and (p_area_preference is null or dt.area = p_area_preference)
          and not exists (
            select 1 from public.reservation_tables rt
            where rt.table_id = dt.id
              and rt.active = true
              and rt.occupied_during && v_occupied
          )
          and not exists (
            select 1 from public.blocks b
            where (
              (b.scope = 'mesa' and b.table_id = dt.id)
              or (b.scope = 'area' and b.area = dt.area)
              or (b.scope = 'restaurante')
            ) and b.during && v_occupied
          )
        order by dt.capacity asc, dt.code asc
      loop
        begin
          insert into public.reservation_tables (reservation_id, table_id, occupied_during, active)
            values (v_res.id, v_table.id, v_occupied, true)
            on conflict (reservation_id, table_id) do update
              set occupied_during = excluded.occupied_during,
                  active = true;
          v_assigned := true;
          v_assigned_code := v_table.code;
          v_assigned_area := v_table.area;
          exit;
        exception when exclusion_violation then
          continue;
        end;
      end loop;

      if not v_assigned then
        raise exception 'CU_NO_AVAILABILITY';
      end if;
    end if;
  exception when others then
    if sqlerrm = 'CU_NO_AVAILABILITY' then
      return query select false, null::text, null::text, null::text,
        'No hay mesas disponibles para el nuevo horario solicitado. Tu reserva anterior sigue intacta.'::text;
      return;
    end if;
    raise;
  end;

  update public.reservations
    set party_size = p_party_size,
        area_preference = p_area_preference,
        service = p_service,
        starts_at = p_starts_at,
        ends_at = v_end_ts,
        status = v_next_status,
        needs_manual_review = v_needs_review,
        notes = coalesce(p_notes, notes),
        updated_at = now()
    where id = v_res.id;

  insert into public.reservation_events (reservation_id, old_status, new_status, changed_by, notes)
    values (v_res.id, v_res.status, v_next_status, null, 'Modificada por el cliente');

  return query select true, v_next_status, v_assigned_code, v_assigned_area, null::text;
end;
$$;

revoke execute on function public.change_reservation(text, text, timestamptz, int, text, text, text) from public, anon, authenticated;
grant execute on function public.change_reservation(text, text, timestamptz, int, text, text, text) to service_role;


-- ── Cancel reservation (public facing — validates code + phone) ──
create or replace function public.cancel_reservation(
  p_code text,
  p_phone text
)
returns table (
  success boolean,
  error_message text
)
language plpgsql
set search_path = ''
as $$
declare
  v_res record;
  v_settings record;
begin
  select * into v_settings from public.settings where id = 1;

  select * into v_res
    from public.reservations r
    where r.code = p_code and r.guest_phone = p_phone;

  if not found then
    return query select false, 'No se encontró la reserva con esos datos.'::text;
    return;
  end if;

  if v_res.status not in ('pendiente', 'confirmada') then
    return query select false, 'La reserva no puede ser cancelada en su estado actual.'::text;
    return;
  end if;

  if v_res.starts_at < now() + (v_settings.change_cutoff_minutes || ' minutes')::interval then
    return query select false,
      ('Los cambios deben comunicarse con al menos ' || v_settings.change_cutoff_minutes || ' minutos de anticipación. Por favor contacte al restaurante por WhatsApp.')::text;
    return;
  end if;

  return query select * from public.transition_reservation(v_res.id, 'cancelada', null, 'Cancelada por el cliente');
end;
$$;

revoke execute on function public.cancel_reservation(text, text) from public, anon, authenticated;
grant execute on function public.cancel_reservation(text, text) to service_role;
