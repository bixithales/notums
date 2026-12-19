-- Kullanıcı başına günlük yapay zekâ kotası.
-- Önce test projesinde çalıştır. Sonra Vercel'de AI_DAILY_LIMIT değerini ver (ör. 400).
-- Sunucu her istekte use_ai_quota(birim) çağırır; işlev bugünkü toplamı döndürür, sunucu sınırla karşılaştırır.
-- Kullanıcı işlevi kendisi çağırsa bile yalnızca kendi sayacını artırabilir.

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default (now() at time zone 'Europe/Istanbul')::date,
  units integer not null default 0,
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;

drop policy if exists "ai_usage_own_read" on public.ai_usage;
create policy "ai_usage_own_read" on public.ai_usage
  for select to authenticated using (user_id = (select auth.uid()));
-- Ekleme ve güncelleme politikası yok: yazma yalnızca aşağıdaki işlevle olur.

create or replace function public.use_ai_quota(units integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  n integer := greatest(1, least(coalesce(units, 1), 10));
  today date := (now() at time zone 'Europe/Istanbul')::date;
  total integer;
begin
  if uid is null then
    raise exception 'login required';
  end if;
  insert into public.ai_usage (user_id, day, units)
  values (uid, today, n)
  on conflict (user_id, day) do update set units = public.ai_usage.units + excluded.units
  returning public.ai_usage.units into total;
  return total;
end;
$$;

revoke all on function public.use_ai_quota(integer) from public, anon;
grant execute on function public.use_ai_quota(integer) to authenticated;

-- Eski kayıtları temizlemek için (isteğe bağlı, elle):
-- delete from public.ai_usage where day < current_date - 60;
