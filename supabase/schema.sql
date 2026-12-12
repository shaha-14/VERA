-- VÉRA Luxury Handbags — Supabase Database Schema
-- Run this script once in your Supabase Dashboard: SQL Editor -> New Query -> Run

-- 1. Products table (VÉRA Handbags Catalog)
create table if not exists public.products (
  id integer primary key,
  name text not null,
  name_en text not null,
  category text not null,
  category_en text not null,
  price numeric(10, 3) not null,
  image text not null,
  note text not null,
  note_en text not null,
  description text not null,
  description_en text not null,
  dimensions text not null,
  dimensions_en text not null,
  label text,
  label_en text,
  best boolean not null default false,
  newest boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
  on public.products
  for select
  using (true);

-- Seed the 8 VÉRA handbags (idempotent)
insert into public.products (
  id, name, name_en, category, category_en, price, image,
  note, note_en, description, description_en, dimensions, dimensions_en,
  label, label_en, best, newest
) values
  (
    1,
    'حقيبة إليان الكلاسيكية',
    'Éliane Classic Bag',
    'كلاسيكية',
    'Classic',
    189,
    'vera-product-1.jpg',
    'جلد طبيعي · بني كونياك',
    'Genuine leather · cognac',
    'تصميم معماري خالد مستوحى من الأناقة الأوروبية الهادئة. مصنوعة من جلد طبيعي فاخر بدرجة البني الكونياك الدافئ مع قفل معدني بلمسة ذهبية ناعمة لترافقكِ في العمل والاجتماعات والمناسبات الراقية.',
    'A timeless architectural silhouette inspired by quiet European craftsmanship. Made from genuine cognac leather with soft gold-tone hardware, suited for workdays, formal meetings, and refined dinners.',
    '26 × 19 × 10 سم',
    '26 × 19 × 10 cm',
    'الأكثر طلباً',
    'Bestseller',
    true,
    false
  ),
  (
    2,
    'حقيبة لورين للكتف',
    'Laurène Shoulder Bag',
    'كتف',
    'Shoulder',
    164,
    'vera-product-2.jpg',
    'جلد ناعم · تاوب دافئ',
    'Supple leather · warm taupe',
    'حقيبة كتف انسيابية بملمس جلد ناعم ولون تاوب محايد ينسجم بسهولة مع إطلالاتكِ اليومية والرسمية، بحزام مريح ومساحة داخلية مرتبة.',
    'A fluid shoulder silhouette in supple warm-taupe leather that pairs effortlessly with daily and smart-casual attire, featuring a comfortable strap and organized interior.',
    '28 × 17 × 9 سم',
    '28 × 17 × 9 cm',
    null,
    null,
    true,
    false
  ),
  (
    3,
    'حقيبة ماريسا الكبيرة',
    'Marisa Everyday Tote',
    'كبيرة',
    'Tote',
    215,
    'vera-product-3.jpg',
    'جلد عاجي · مساحة رحبة',
    'Ivory leather · generous interior',
    'رفيقة الأيام المزدحمة بأناقة لا تتنازل عن العملية. مصنوعة من جلد عاجي نقي بسعة رحبة تتسع لمستلزمات العمل والجامعة والسفر القصير.',
    'An elevated everyday companion that balances minimalism with generous capacity. Crafted in clean ivory leather to carry work, university, and daily essentials with ease.',
    '38 × 28 × 14 سم',
    '38 × 28 × 14 cm',
    'جديد',
    'New',
    false,
    true
  ),
  (
    4,
    'حقيبة نوا كروس',
    'Noa Crossbody',
    'كروس',
    'Crossbody',
    142,
    'vera-product-4.jpg',
    'جلد أسود · لمسات ذهبية',
    'Black leather · soft gold details',
    'حقيبة كروس أنيقة باللون الأسود الكلاسيكي وتفاصيل ذهبية هادئة، تمنحكِ حرية الحركة خلال اليوم وتنتقل معكِ بسلاسة إلى المساء.',
    'A sleek black leather crossbody finished with understated soft-gold accents, offering hands-free ease from daytime errands to evening outings.',
    '22 × 15 × 7 سم',
    '22 × 15 × 7 cm',
    null,
    null,
    true,
    false
  ),
  (
    5,
    'حقيبة سيلين للمساء',
    'Céline Evening Clutch',
    'مناسبات',
    'Occasion',
    128,
    'vera-product-5.jpg',
    'ساتان شامبانيا · إصدار محدود',
    'Champagne satin · limited edition',
    'قطعة مسائية حريرية بدرجة الشامبانيا الهادئة وإغلاق معدني رقيق، مصممة لتضفي إشراقة ناعمة على إطلالات السهرات والمناسبات الخاصة.',
    'A refined evening clutch in luminous champagne satin with a delicate clasp, crafted to complement formal occasions and special evenings.',
    '21 × 12 × 5 سم',
    '21 × 12 × 5 cm',
    'جديد',
    'New',
    false,
    true
  ),
  (
    6,
    'حقيبة أماليا السرجية',
    'Amalia Saddle Bag',
    'كتف',
    'Shoulder',
    176,
    'vera-product-6.jpg',
    'جلد شوكولاتة · تصميم منحوت',
    'Chocolate leather · sculpted silhouette',
    'حقيبة سرجية بخطوط منحوتة ولون شوكولاتة غني يعكس هوية VÉRA الدافئة، مثالية للإطلالات اليومية الراقية.',
    'A sculpted saddle bag in rich dark chocolate leather reflecting VÉRA’s warm signature palette, designed for polished daily wear.',
    '24 × 18 × 8 سم',
    '24 × 18 × 8 cm',
    null,
    null,
    false,
    true
  ),
  (
    7,
    'حقيبة إيزابيل الصغيرة',
    'Isabelle Mini Crossbody',
    'كروس',
    'Crossbody',
    139,
    'vera-product-7.jpg',
    'جلد عاجي · خفيفة وعملية',
    'Ivory leather · light and considered',
    'حقيبة كروس صغيرة وخفيفة باللون العاجي، صُممت للخروجات السريعة واللقاءات النهارية بلمسة أنثوية ناعمة.',
    'A lightweight mini crossbody in soft ivory leather, thoughtfully proportioned for effortless daytime outings and coffee dates.',
    '19 × 13 × 6 سم',
    '19 × 13 × 6 cm',
    null,
    null,
    false,
    false
  ),
  (
    8,
    'حقيبة أودري للمناسبات',
    'Audrey Evening Bag',
    'مناسبات',
    'Occasion',
    151,
    'vera-product-8.jpg',
    'مخمل أسود · لمسة مسائية',
    'Black velvet · an evening finish',
    'حقيبة مناسبات فاخرة من المخمل الأسود العميق بتفاصيل دقيقة، تمنح إطلالتكِ المسائية حضوراً كلاسيكياً لافتاً.',
    'An opulent evening bag in deep black velvet with refined detailing, bringing classic poise to formal dinners and celebrations.',
    '20 × 13 × 6 سم',
    '20 × 13 × 6 cm',
    null,
    null,
    false,
    false
  )
on conflict (id) do nothing;

-- 2. User profiles table linked to Supabase Auth (auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  favorites integer[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id);

-- Automatically create a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
