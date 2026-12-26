-- Versões somente de registros já sincronizados. Um livro sem alteração ocupa uma única versão.
create extension if not exists pg_cron;
create schema if not exists readtrack_private;
revoke all on schema readtrack_private from public, anon, authenticated;
create table readtrack_private.backup_days(day date primary key);
create table readtrack_private.backup_versions(
 owner uuid references auth.users(id) on delete cascade,
 key text not null, day date not null, version bigint not null,
 payload jsonb, primary key(owner,key,day)
);
create function readtrack_private.capture() returns void language plpgsql set search_path='' as $$
declare today date := (now() at time zone 'UTC')::date;
begin
 perform pg_advisory_xact_lock(72180999);
 insert into readtrack_private.backup_days values(today) on conflict do nothing;
 insert into readtrack_private.backup_versions(owner,key,day,version,payload)
 select r.user_id,r.key,today,r.version,r.payload from public.readtrack_records r
 where not exists(select 1 from readtrack_private.backup_versions v
 where v.owner=r.user_id and v.key=r.key and v.version=r.version)
 on conflict(owner,key,day) do update set version=excluded.version,payload=excluded.payload;
 delete from readtrack_private.backup_days where day not in
 (select day from readtrack_private.backup_days order by day desc limit 7)
 and day not in (select max(day) from readtrack_private.backup_days group by date_trunc('week',day::timestamp) order by max(day) desc limit 4);
 delete from readtrack_private.backup_versions v where not exists(
 select 1 from readtrack_private.backup_days d where d.day>=v.day and not exists
 (select 1 from readtrack_private.backup_versions later where later.owner=v.owner and later.key=v.key and later.day>v.day and later.day<=d.day));
end $$;
revoke all on function readtrack_private.capture() from public,anon,authenticated;
select cron.schedule('readtrack-daily-backup','17 3 * * *','select readtrack_private.capture()');
-- A tabela privada não é exposta à API. A leitura exige conta e respeita o proprietário.
create function public.readtrack_backup_days() returns table(day date) language sql security definer stable set search_path='' as $$
 select d.day from readtrack_private.backup_days d where exists(
 select 1 from readtrack_private.backup_versions v where v.owner=(select auth.uid()) and v.day<=d.day)
 order by d.day desc
$$;
create function public.readtrack_backup_page(p_day date,p_after text default '') returns table(key text,payload jsonb)
language sql security definer stable set search_path='' as $$
 select hist.key,hist.payload from (select distinct on(v.key) v.key,v.payload from readtrack_private.backup_versions v
 where v.owner=(select auth.uid()) and v.key>p_after and v.day<=p_day and exists(select 1 from readtrack_private.backup_days d where d.day=p_day)
 order by v.key,v.day desc) hist where hist.payload is not null order by hist.key limit 500
$$;
revoke all on function public.readtrack_backup_days(),public.readtrack_backup_page(date,text) from public,anon;
grant execute on function public.readtrack_backup_days(),public.readtrack_backup_page(date,text) to authenticated;
