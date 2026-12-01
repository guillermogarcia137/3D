create table public.categories (
 name text primary key check (name = trim(name) and char_length(name) between 1 and 60 and lower(name) not in ('todo','favoritos'))
);
create unique index categories_name_ci on public.categories (lower(name));
insert into public.categories(name) values ('Soportes'),('Piezas'),('Decoración'),('Organización'),('Otros');
insert into public.categories(name) select distinct trim(category) from public.products where char_length(trim(category)) between 1 and 60 and lower(trim(category)) not in ('todo','favoritos') on conflict do nothing;
alter table public.categories enable row level security;
revoke all on public.categories from anon,authenticated;
grant select on public.categories to anon,authenticated;
grant insert on public.categories to authenticated;
create policy "Read categories" on public.categories for select to anon,authenticated using (true);
create policy "Admin add categories" on public.categories for insert to authenticated with check ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true');
