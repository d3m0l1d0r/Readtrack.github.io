create or replace function public.readtrack_period_summary(p_start timestamptz, p_end timestamptz, p_zone text default 'UTC')
returns table(sessions bigint, pages numeric, minutes numeric, active_days bigint, streak bigint)
language sql stable security invoker set search_path='' as $$
with items as (
 select payload->'data' as d from public.readtrack_records
 where user_id=(select auth.uid()) and key>='session/' and key<'session0' and not deleted
), valid as (
 select (d->>'startTime')::numeric as ms,
 case when jsonb_typeof(d->'pagesRead')='number' then greatest(0,(d->>'pagesRead')::numeric) else 0 end as pg,
 case when jsonb_typeof(d->'duration')='number' then greatest(0,(d->>'duration')::numeric)/60000 else 0 end as mn
 from items where jsonb_typeof(d->'startTime')='number'
), dates as (
 select (to_timestamp((ms/1000)::double precision) at time zone p_zone)::date as day,pg,mn
 from valid where ms>=extract(epoch from p_start)*1000 and ms<extract(epoch from p_end)*1000
), days as (select distinct day from dates where pg>0 or mn>0),
ordered as (select day, day+row_number() over(order by day desc)::int as grp from days),
last_run as (select count(*) as n,max(day) as ending from ordered group by grp order by ending desc limit 1)
select count(*),coalesce(sum(pg),0),coalesce(sum(mn),0),(select count(*) from days),
 coalesce((select n from last_run where ending>=(p_end at time zone p_zone)::date-1),0) from dates
$$;
revoke all on function public.readtrack_period_summary(timestamptz,timestamptz,text) from public,anon;
grant execute on function public.readtrack_period_summary(timestamptz,timestamptz,text) to authenticated;
