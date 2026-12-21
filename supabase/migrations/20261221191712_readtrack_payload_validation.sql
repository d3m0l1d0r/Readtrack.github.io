alter table public.readtrack_records drop constraint readtrack_payload_shape;
alter table public.readtrack_records add constraint readtrack_payload_shape check (
 payload is null or (jsonb_typeof(payload)='object' and payload ? 'type' and payload ? 'data'
 and jsonb_typeof(payload->'data')='object' and payload->>'type'=split_part(key,'/',1))
);
