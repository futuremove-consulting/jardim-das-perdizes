-- Explicit least-privilege RLS policies and indexes for foreign-key lookups.
create index if not exists market_snapshots_condominium_idx
  on public.market_snapshots(condominium_id);
create index if not exists review_queue_run_idx
  on public.review_queue(run_id);

create policy radar_service_role_condominiums on public.condominiums
  for all to service_role using (true) with check (true);
create policy radar_service_role_runs on public.radar_runs
  for all to service_role using (true) with check (true);
create policy radar_service_role_listings on public.listings
  for all to service_role using (true) with check (true);
create policy radar_service_role_listing_sources on public.listing_sources
  for all to service_role using (true) with check (true);
create policy radar_service_role_observations on public.listing_observations
  for all to service_role using (true) with check (true);
create policy radar_service_role_snapshots on public.market_snapshots
  for all to service_role using (true) with check (true);
create policy radar_service_role_review_queue on public.review_queue
  for all to service_role using (true) with check (true);
