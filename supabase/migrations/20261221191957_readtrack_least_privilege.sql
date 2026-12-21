-- Hosted projects may inherit default ALL grants. Reset before allowing only the required operations.
revoke all on public.readtrack_records from authenticated;
grant select,insert on public.readtrack_records to authenticated;
grant update(payload,deleted,version,mutation_id,updated_at) on public.readtrack_records to authenticated;
