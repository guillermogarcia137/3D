create table public.feedback (
 id uuid primary key default gen_random_uuid(),
 product_id uuid references public.products(id) on delete set null,
 sender_name text not null default '' check (char_length(sender_name)<=80),
 reply_email text check (reply_email is null or (char_length(reply_email)<=254 and reply_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')),
 message text not null check (char_length(trim(message)) between 5 and 2000),
 created_at timestamptz not null default now(),
 is_read boolean not null default false
);
alter table public.feedback enable row level security;
revoke all on public.feedback from anon,authenticated;
grant insert (product_id,sender_name,reply_email,message) on public.feedback to anon,authenticated;
grant select on public.feedback to authenticated;
grant update (is_read) on public.feedback to authenticated;
grant delete on public.feedback to authenticated;
create policy "Submit feedback" on public.feedback for insert to anon,authenticated
with check (product_id is null or exists(select 1 from public.products p where p.id=product_id and p.published));
create policy "Admin feedback read" on public.feedback for select to authenticated using ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true');
create policy "Admin feedback status" on public.feedback for update to authenticated using ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true') with check ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true');
create policy "Admin feedback delete" on public.feedback for delete to authenticated using ((select auth.jwt()->'app_metadata'->>'web3d_admin')='true');
