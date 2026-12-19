create table public.planes_nutricionales (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users(id),
 paciente_id uuid not null references public.pacientes(id) on delete cascade,
 created_at timestamptz not null default now(),
 catalog_version text not null,
 plan jsonb not null check(jsonb_typeof(plan)='object' and jsonb_typeof(plan->'days')='array' and jsonb_array_length(plan->'days')=30)
);
alter table public.planes_nutricionales enable row level security;
revoke all on table public.planes_nutricionales from public, anon, authenticated;
grant select,insert on table public.planes_nutricionales to authenticated;
create index planes_nutricionales_owner_paciente_idx on public.planes_nutricionales(owner,paciente_id,created_at desc);
create policy planes_nutricionales_select on public.planes_nutricionales for select to authenticated using (owner=(select auth.uid()) and exists (select 1 from public.pacientes p where p.id=paciente_id and p.owner=(select auth.uid())));
create policy planes_nutricionales_insert on public.planes_nutricionales for insert to authenticated with check (owner=(select auth.uid()) and exists (select 1 from public.pacientes p where p.id=paciente_id and p.owner=(select auth.uid()) and p.ozempic is true));
