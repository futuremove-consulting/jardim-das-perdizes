-- Run after applying all Radar migrations. Rollback-only end-to-end schema fixture.
begin;
do $$
declare
  v_run uuid := gen_random_uuid();
  v_sale uuid := gen_random_uuid();
  v_rent uuid := gen_random_uuid();
  v_condo uuid;
  v_count integer;
  v_rls_count integer;
begin
  select id into v_condo from public.condominiums where slug = 'sequoia';
  if v_condo is null then raise exception 'seeded condominium missing'; end if;

  select count(*) into v_rls_count
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname in (
    'condominiums','radar_runs','listings','listing_sources',
    'listing_observations','market_snapshots','review_queue'
  ) and c.relrowsecurity;
  if v_rls_count <> 7 then raise exception 'RLS is not enabled on all Radar tables'; end if;
  if has_table_privilege('anon','public.listings','select')
    or has_table_privilege('authenticated','public.listings','select') then
    raise exception 'public/authenticated read access unexpectedly granted';
  end if;

  insert into public.radar_runs (id, methodology_version, status, records_seen, records_normalized)
  values (v_run, 'smoke-test', 'running', 2, 2);

  insert into public.listings (id, operation_type, condominium_id, asking_price_brl, status)
  values (v_sale, 'sale', v_condo, 2500000, 'active');
  insert into public.listings (id, operation_type, condominium_id, asking_rent_brl, status)
  values (v_rent, 'rent', v_condo, 8500, 'active');

  insert into public.listing_sources (listing_id, source_name, source_listing_id, canonical_url)
  values
    (v_sale, 'smoke-test', v_sale::text, 'https://example.invalid/sale'),
    (v_rent, 'smoke-test', v_rent::text, 'https://example.invalid/rent');

  insert into public.listing_observations (listing_id, run_id, observed_at, asking_price_brl, status)
  values (v_sale, v_run, now(), 2500000, 'active');
  insert into public.listing_observations (listing_id, run_id, observed_at, asking_rent_brl, status)
  values (v_rent, v_run, now(), 8500, 'active');

  -- Same run/listing pair is idempotent and must not overwrite the first observation.
  insert into public.listing_observations (listing_id, run_id, observed_at, asking_price_brl, status)
  values (v_sale, v_run, now(), 2300000, 'active')
  on conflict (listing_id, run_id) do nothing;

  insert into public.market_snapshots (run_id, operation_type, condominium_id, sample_size, price_median_brl)
  values (v_run, 'sale', v_condo, 1, 2500000);
  insert into public.market_snapshots (run_id, operation_type, condominium_id, sample_size, rent_median_brl)
  values (v_run, 'rent', v_condo, 1, 8500);

  select count(*) into v_count from public.listing_observations where run_id = v_run;
  if v_count <> 2 then raise exception 'idempotent observation count mismatch'; end if;
  if not exists (select 1 from public.listing_observations where listing_id=v_sale and run_id=v_run and asking_price_brl=2500000) then
    raise exception 'original observation was unexpectedly overwritten';
  end if;

  begin
    insert into public.listings (operation_type, asking_price_brl, status)
    values ('rent', 1000000, 'active');
    raise exception 'sale/rent price segregation constraint did not reject invalid row';
  exception when check_violation then
    null;
  end;

  begin
    update public.listing_observations set status = 'inactive' where run_id = v_run;
    raise exception 'append-only observation trigger did not reject update';
  exception when others then
    if sqlerrm = 'append-only observation trigger did not reject update' then raise; end if;
  end;

  update public.radar_runs
  set status = 'succeeded', finished_at = now(), records_persisted = 2
  where id = v_run;
  if not exists (select 1 from public.radar_runs where id = v_run and status = 'succeeded') then
    raise exception 'run status read-after-write failed';
  end if;
end $$;
rollback;
