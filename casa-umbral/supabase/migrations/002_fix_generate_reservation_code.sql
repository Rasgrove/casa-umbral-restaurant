-- Fix ambiguous column reference "code" in generate_reservation_code()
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

