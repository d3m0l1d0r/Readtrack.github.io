-- Disposable users and records are rolled back; no emails or real accounts are created.
begin;
insert into auth.users(id,aud,role,email) values
 ('11111111-1111-4111-8111-111111111111','authenticated','authenticated','readtrack-qa-a@example.invalid'),
 ('22222222-2222-4222-8222-222222222222','authenticated','authenticated','readtrack-qa-b@example.invalid');
insert into public.readtrack_records(user_id,key,payload,mutation_id) values
 ('22222222-2222-4222-8222-222222222222','book/foreign','{"type":"book","data":{"id":"foreign","title":"Private B"}}','00000000-0000-4000-8000-000000000001');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$ declare result record;affected integer;blocked boolean;begin
 select * into result from public.readtrack_write_record('11111111-1111-4111-8111-111111111111','book/one','{"type":"book","data":{"id":"one","title":"Study"}}',false,0,'00000000-0000-4000-8000-000000000002');
 assert result.applied and result.version=1,'insert failed';
 select * into result from public.readtrack_write_record('11111111-1111-4111-8111-111111111111','book/one','{"type":"book","data":{"id":"one","title":"Study"}}',false,0,'00000000-0000-4000-8000-000000000002');
 assert result.applied and result.version=1,'retry is not idempotent';
 select * into result from public.readtrack_write_record('11111111-1111-4111-8111-111111111111','book/one','{"type":"book","data":{"id":"one","title":"Wrong revision"}}',false,0,'00000000-0000-4000-8000-000000000003');
 assert not result.applied and result.payload->'data'->>'title'='Study','CAS failed';
 select * into result from public.readtrack_write_record('11111111-1111-4111-8111-111111111111','book/one','{"type":"book","data":{"id":"one","title":"Edited"}}',false,1,'00000000-0000-4000-8000-000000000004');
 assert result.applied and result.version=2,'update failed';
 assert (select count(*) from public.readtrack_records)=1,'RLS read leaked B data';
 update public.readtrack_records set payload='{"type":"book","data":{"title":"attack"}}' where user_id='22222222-2222-4222-8222-222222222222';get diagnostics affected=row_count;
 assert affected=0,'RLS write leaked B data';
 blocked=false;begin perform public.readtrack_write_record('22222222-2222-4222-8222-222222222222','book/x','{"type":"book","data":{}}',false,0,gen_random_uuid());exception when insufficient_privilege then blocked=true;end;assert blocked,'account switch is not blocked';
 blocked=false;begin perform public.readtrack_write_record('11111111-1111-4111-8111-111111111111','book/pdf','{"type":"book","data":{"pdfData":"JVBERi0="}}',false,0,gen_random_uuid());exception when check_violation then blocked=true;end;assert blocked,'PDF field accepted';
 blocked=false;begin perform public.readtrack_write_record('11111111-1111-4111-8111-111111111111','book/bad','{}',false,0,gen_random_uuid());exception when check_violation then blocked=true;end;assert blocked,'malformed payload accepted';
 select * into result from public.readtrack_write_record('11111111-1111-4111-8111-111111111111','book/one',null,true,2,'00000000-0000-4000-8000-000000000005');assert result.applied and result.deleted and result.version=3,'tombstone failed';
 blocked=false;begin delete from public.readtrack_records;exception when insufficient_privilege then blocked=true;end;assert blocked,'physical deletes must be denied';
end $$;
set local role anon;
do $$ declare blocked boolean=false;begin
 begin perform count(*) from public.readtrack_records;exception when insufficient_privilege then blocked=true;end;assert blocked,'anonymous reads allowed';
 assert not has_function_privilege('anon','public.readtrack_write_record(uuid,text,jsonb,boolean,bigint,uuid)','EXECUTE'),'anonymous RPC allowed';
end $$;
reset role;
select 'PASS: RLS isolation, CAS, idempotent retries, tombstones, account binding, anonymous denial, PDF rejection and payload validation' as result;
rollback;
