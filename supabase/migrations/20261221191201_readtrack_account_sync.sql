-- ReadTrack metadata only. No Storage bucket and no PDF column.
create table public.readtrack_records (
 user_id uuid not null references auth.users(id) on delete cascade,
 key text not null check (length(key) between 1 and 512 and key ~ '^(book|article|session|goal|highlight|writing|note|bookmark|position|filename|setting|preference|conflict)/.+$'),
 payload jsonb,
 deleted boolean not null default false,
 version bigint not null default 1 check(version between 1 and 9007199254740991),
 mutation_id uuid not null,
 updated_at timestamptz not null default now(),
 primary key(user_id,key),
 constraint readtrack_tombstone check (deleted = (payload is null)),
 constraint readtrack_payload_shape check (payload is null or (jsonb_typeof(payload)='object' and jsonb_typeof(payload->'data')='object' and payload->>'type'=split_part(key,'/',1))),
 constraint readtrack_payload_size check (payload is null or octet_length(payload::text)<=1000000),
 constraint readtrack_no_files_or_credentials check (payload is null or payload::text !~* '"(pdfData|pdfBytes|pdf_data|access_token|refresh_token|password)"[[:space:]]*:')
);
alter table public.readtrack_records enable row level security;
alter table public.readtrack_records force row level security;
revoke all on public.readtrack_records from anon,public;
grant select,insert on public.readtrack_records to authenticated;
grant update(payload,deleted,version,mutation_id,updated_at) on public.readtrack_records to authenticated;
create policy readtrack_select_own on public.readtrack_records for select to authenticated using ((select auth.uid())=user_id);
create policy readtrack_insert_own on public.readtrack_records for insert to authenticated with check ((select auth.uid())=user_id);
create policy readtrack_update_own on public.readtrack_records for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);

create function public.readtrack_write_record(p_owner uuid,p_key text,p_payload jsonb,p_deleted boolean,p_base_version bigint,p_mutation uuid)
returns table(key text,payload jsonb,deleted boolean,version bigint,mutation_id uuid,applied boolean)
language plpgsql security invoker set search_path='' as $$
declare item public.readtrack_records%rowtype;
begin
 if auth.uid() is null or auth.uid()<>p_owner then raise exception 'Account mismatch' using errcode='42501';end if;
 select r.* into item from public.readtrack_records r where r.user_id=p_owner and r.key=p_key for update;
 if found then
  if item.mutation_id=p_mutation then return query select item.key,item.payload,item.deleted,item.version,item.mutation_id,true;return;end if;
  if item.version<>p_base_version then return query select item.key,item.payload,item.deleted,item.version,item.mutation_id,false;return;end if;
  update public.readtrack_records r set payload=p_payload,deleted=p_deleted,version=r.version+1,mutation_id=p_mutation,updated_at=now()
   where r.user_id=p_owner and r.key=p_key returning r.* into item;
 else
  if p_base_version<>0 then raise exception 'Unknown base revision';end if;
  insert into public.readtrack_records(user_id,key,payload,deleted,version,mutation_id)
   values(p_owner,p_key,p_payload,p_deleted,1,p_mutation) on conflict do nothing returning * into item;
  if not found then
   select r.* into item from public.readtrack_records r where r.user_id=p_owner and r.key=p_key;
   return query select item.key,item.payload,item.deleted,item.version,item.mutation_id,item.mutation_id=p_mutation;return;
  end if;
 end if;
 return query select item.key,item.payload,item.deleted,item.version,item.mutation_id,true;
end $$;
revoke all on function public.readtrack_write_record(uuid,text,jsonb,boolean,bigint,uuid) from public,anon;
grant execute on function public.readtrack_write_record(uuid,text,jsonb,boolean,bigint,uuid) to authenticated;
alter publication supabase_realtime add table public.readtrack_records;
