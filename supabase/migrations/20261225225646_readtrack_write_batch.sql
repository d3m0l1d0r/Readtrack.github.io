create index if not exists readtrack_records_changes on public.readtrack_records(user_id,updated_at,key);
create or replace function public.readtrack_write_batch(p_owner uuid,p_jobs jsonb)
returns table(key text,payload jsonb,deleted boolean,version bigint,mutation_id uuid,applied boolean)
language plpgsql security invoker set search_path='' as $$
declare job jsonb;
begin
 if auth.uid() is null or auth.uid()<>p_owner then raise exception 'Account mismatch' using errcode='42501'; end if;
 if jsonb_typeof(p_jobs)<>'array' or jsonb_array_length(p_jobs)>500 then raise exception 'Invalid batch'; end if;
 for job in select value from jsonb_array_elements(p_jobs) order by value->>'key' loop
 return query select * from public.readtrack_write_record(p_owner,job->>'key',nullif(job->'payload','null'::jsonb),(job->'payload')='null'::jsonb,(job->>'base')::bigint,(job->>'mutation')::uuid);
 end loop;
end $$;
revoke all on function public.readtrack_write_batch(uuid,jsonb) from public,anon;
grant execute on function public.readtrack_write_batch(uuid,jsonb) to authenticated;
