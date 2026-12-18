-- Per-site SEO on the shared Pak Clay database (2026-12-19, SylJo Tech)
--
-- One catalogue (products, categories, photos) serves several storefronts.
-- To stop them competing with each other in Google, each site gets its own
-- blog posts and its own product copy on top of the shared catalogue.
--
--   sites                 one row per storefront (key used by each front end's VITE_SITE_KEY)
--   blog_posts.site_key   which site a post belongs to (existing posts -> pakclay)
--   product_site_content  per-site description / SEO title / meta / FAQs / image alt
--
-- pakclay.com keeps using the columns already on `products` as its copy, so
-- nothing on pakclay.com changes. A product with no row for a site falls back
-- to the shared copy, and that site points its canonical tag at pakclay.com
-- until unique copy is written.
--
-- Additive only: no column is dropped or renamed, no existing row is changed
-- except giving existing blog posts site_key = 'pakclay'. Safe to run twice.
-- Run it in the Supabase SQL editor of project rnmkbiweqjdgdmqavaso.

begin;

create table if not exists public.sites (
  key        text primary key,
  name       text not null,
  domain     text not null,
  created_at timestamptz not null default now()
);

insert into public.sites (key, name, domain) values
  ('pakclay',       'PAKCLAY.COM',     'pakclay.com'),
  ('clayrooftiles', 'Clay Roof Tiles', 'clayrooftiles.com.pk'),
  ('pakclaytiles',  'Pak Clay Tiles',  'pakclaytiles.com')
on conflict (key) do nothing;

alter table public.sites enable row level security;
drop policy if exists "sites public read" on public.sites;
create policy "sites public read" on public.sites for select using (true);
drop policy if exists "sites admin write" on public.sites;
create policy "sites admin write" on public.sites for all to authenticated using (true) with check (true);

-- Blog posts belong to one site. Existing posts are pakclay.com's.
alter table public.blog_posts
  add column if not exists site_key text not null default 'pakclay' references public.sites (key);
create index if not exists blog_posts_site_key_idx on public.blog_posts (site_key, status, published_at desc);

-- Per-site product copy. Every column is optional: an empty one falls back
-- to the shared value on `products`.
create table if not exists public.product_site_content (
  product_id         uuid not null references public.products (id) on delete cascade,
  site_key           text not null references public.sites (key) on delete cascade,
  description        text,
  seo_title          text,
  meta_description   text,
  focus_keyword      text,
  secondary_keywords text[],
  faqs               jsonb,
  image_alt          text,
  updated_at         timestamptz not null default now(),
  primary key (product_id, site_key)
);
create index if not exists product_site_content_site_idx on public.product_site_content (site_key);

alter table public.product_site_content enable row level security;
drop policy if exists "product_site_content public read" on public.product_site_content;
create policy "product_site_content public read" on public.product_site_content for select using (true);
drop policy if exists "product_site_content admin write" on public.product_site_content;
create policy "product_site_content admin write" on public.product_site_content for all to authenticated using (true) with check (true);

create or replace function public.touch_product_site_content() returns trigger
language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists product_site_content_touch on public.product_site_content;
create trigger product_site_content_touch before update on public.product_site_content
  for each row execute function public.touch_product_site_content();

commit;
