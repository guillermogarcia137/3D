create table public.product_options (
 kind text not null check (kind in ('material','color','status')),
 name text not null check (name=trim(name) and char_length(name) between 1 and 60),
 primary key(kind,name)
);
create unique index product_options_name_ci on public.product_options(kind,lower(name));
insert into public.product_options(kind,name) values
 ('material','PLA'),('material','PETG'),('material','ABS'),('material','ASA'),('material','TPU'),('material','Resina'),
 ('color','Negro'),('color','Blanco'),('color','Gris'),('color','Azul'),('color','Rojo'),('color','Verde'),('color','Morado'),('color','Transparente'),('color','Multicolor'),
 ('status','Disponible'),('status','Bajo pedido'),('status','Vendido'),('status','Exposición');
insert into public.product_options(kind,name) select 'material',trim(material) from public.products where char_length(trim(material)) between 1 and 60 on conflict do nothing;
insert into public.product_options(kind,name) select 'color',trim(color) from public.products where char_length(trim(color)) between 1 and 60 on conflict do nothing;
alter table public.product_options enable row level security;
revoke all on public.product_options from anon,authenticated;
grant select on public.product_options to anon,authenticated;
grant insert on public.product_options to authenticated;
create policy "Read product options" on public.product_options for select to anon,authenticated using (true);
create policy "Admin add product options" on public.product_options for insert to authenticated with check ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true');
alter table public.products drop constraint products_status_check;
alter table public.products add constraint products_status_length check(char_length(trim(status)) between 1 and 60);
