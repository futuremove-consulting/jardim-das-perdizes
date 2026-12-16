-- Run after applying the Radar migration. Uses a rollback-only synthetic fixture.
begin;
do $$
declare
  v_run uuid := gen_random_uuid();
  v_listing uuid := gen_random_uuid();
  v_snapshot uuid := gen_random_uuid();
  v_condo uuid;
  v_count integer;
begin
  select id into v_condo from public.condominiums where slug = 'sequoia';
  if v_condo is null then raise exception 'seeded condominium missing'; end if;

  insert into public.radar_runs (id, methodology_version, status, records_seen, records_normalized)
  values (v_run, 'smoke-test', 'running', 1, 1);

  insert into public.listings (id, operation_type, condominium_id, asking_price_brl, status)
  values (v_listing, 'sale', v_condo, 2500000, 'active');

  insert into public.listing_sources (listing_id, source_name, source_listing_id, canonical_url)
  values (v_listing, 'smoke-test', v_listing::text, 'https://example.invalid/smoke-test');

  insert into public.listing_observations (listing_id, run_id, observed_at, asking_price_brl, status)
  values (v_listing, v_run, now(), 2500000, 'active');

  insert into public.market_snapshots (id, run_id, operation_type, condominium_id, sample_size, price_median_brl)
  values (v_snapshot, v_run, 'sale', v_condo, 1, 2500000);

  select count(*) into v_count from public.listing_observations where run_id = v_run;
  if v_count <> 1 then raise exception 'read-after-write observation count mismatch'; end if;

  update public.radar_runs set status = 'succeeded', finished_at = now(), records_persisted = 1 where id = v_run;
  if not exists (select 1 from public.radar_runs where id = v_run and status = 'succeeded') then
    raise exception 'run status read-after-write failed';
  end if;

  begin
    update public.listing_observations set status = 'inactive' where run_id = v_run;
    raise exception 'append-only observation trigger did not reject update';
  exception when others then
    if sqlerrm = 'append-only observation trigger did not reject update' then raise; end if;
  end;
end $$;
rollback;
