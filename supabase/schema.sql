-- Run once in a dedicated Supabase project's SQL Editor.
begin;
create table public.products (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 150),
 description text not null default '',
 category text not null default 'Piezas',
 material text not null default '',
 color text not null default '',
 print_time text not null default '',
 price numeric(10,2) check(price >= 0),
 status text not null default 'Disponible' check(status in ('Disponible','Bajo pedido','Vendido','Exposición')),
 photo_path text not null,
 video_path text,
 wallapop_url text check(wallapop_url is null or wallapop_url ~ '^https://([a-zA-Z0-9-]+\.)*wallapop\.com(/|$)'),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.product_models (
 product_id uuid primary key references public.products(id) on delete cascade,
 model_path text not null
);
alter table public.products enable row level security;
alter table public.product_models enable row level security;
revoke all on public.products,public.product_models from anon,authenticated;
grant select on public.products to anon,authenticated;
grant insert,update,delete on public.products to authenticated;
grant select,insert,update,delete on public.product_models to authenticated;
create policy "Published catalog" on public.products for select to anon,authenticated using (published);
create policy "Admin products" on public.products for all to authenticated
 using ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true')
 with check ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true');
create policy "Admin models" on public.product_models for all to authenticated
 using ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true')
 with check ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true');
insert into storage.buckets(id,name,public) values ('web3d-media','web3d-media',false),('web3d-models','web3d-models',false);
create policy "Admin 3D assets" on storage.objects for all to authenticated
 using (bucket_id in ('web3d-media','web3d-models') and (select auth.jwt()->'app_metadata'->>'web3d_admin')='true')
 with check (bucket_id in ('web3d-media','web3d-models') and (select auth.jwt()->'app_metadata'->>'web3d_admin')='true');
create policy "Published 3D media" on storage.objects for select to anon,authenticated
 using (bucket_id='web3d-media' and exists(select 1 from public.products p where p.published and (p.photo_path=storage.objects.name or p.video_path=storage.objects.name)));
commit;
-- Create the administrator in Authentication > Users, then replace the UUID and execute separately:
-- update auth.users set raw_app_meta_data=coalesce(raw_app_meta_data,'{}'::jsonb)||'{"web3d_admin":true}'::jsonb where id='ADMIN-USER-UUID';
