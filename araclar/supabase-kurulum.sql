-- Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
--
-- ENGEL VERİTABANI KURULUMU
-- Supabase sitesinde yeni projeyi açtıktan sonra: SQL Editor → bu dosyanın tamamını yapıştır → Run.
-- Bir kere çalıştırmak yeterlidir.

-- Bildirilen engeller
create table public.engeller (
  id         bigint generated always as identity primary key,
  tur        text not null check (tur in ('arac','esya','kazi','cukur','rampa','sariYol','bilinmiyor')),
  enlem      double precision not null check (enlem between 40.75 and 40.78),    -- sadece pilot bölge
  boylam     double precision not null check (boylam between 29.91 and 29.95),
  cihaz      text not null check (char_length(cihaz) between 6 and 40),          -- kişi bilgisi değil, rastgele numara
  olusturma  timestamptz not null default now()
);

-- "Engel kalktı" diyenler (aynı telefon bir engel için bir kez sayılır)
create table public.kalkti (
  engel_id bigint not null references public.engeller(id) on delete cascade,
  cihaz    text not null check (char_length(cihaz) between 6 and 40),
  primary key (engel_id, cihaz)
);

-- Güvenlik: uygulama sadece OKUYABİLİR ve YENİ KAYIT EKLEYEBİLİR. Silemez, değiştiremez.
alter table public.engeller enable row level security;
alter table public.kalkti   enable row level security;

revoke all on public.engeller, public.kalkti from anon, authenticated;
grant select on public.engeller, public.kalkti to anon;
grant insert (tur, enlem, boylam, cihaz) on public.engeller to anon;
grant insert (engel_id, cihaz) on public.kalkti to anon;

create policy "herkes okur"  on public.engeller for select to anon using (true);
create policy "herkes ekler" on public.engeller for insert to anon with check (true);
create policy "herkes okur"  on public.kalkti   for select to anon using (true);
create policy "herkes ekler" on public.kalkti   for insert to anon with check (true);

-- Kullanıcıların eklediği kalıcı merdiven ve rampalar
create table public.ozellikler (
  id         bigint generated always as identity primary key,
  tur        text not null check (tur in ('merdiven','rampa')),
  enlem      double precision not null check (enlem between 40.75 and 40.78),
  boylam     double precision not null check (boylam between 29.91 and 29.95),
  cihaz      text not null check (char_length(cihaz) between 6 and 40),
  olusturma  timestamptz not null default now()
);

-- "Ben de gördüm" (var = true) ya da "böyle bir şey yok" (var = false). Her telefon bir kez.
create table public.ozellik_oylari (
  ozellik_id bigint not null references public.ozellikler(id) on delete cascade,
  cihaz      text not null check (char_length(cihaz) between 6 and 40),
  var        boolean not null,
  primary key (ozellik_id, cihaz)
);

alter table public.ozellikler     enable row level security;
alter table public.ozellik_oylari enable row level security;

revoke all on public.ozellikler, public.ozellik_oylari from anon, authenticated;
grant select on public.ozellikler, public.ozellik_oylari to anon;
grant insert (tur, enlem, boylam, cihaz) on public.ozellikler to anon;
grant insert (ozellik_id, cihaz, var) on public.ozellik_oylari to anon;

create policy "herkes okur"  on public.ozellikler     for select to anon using (true);
create policy "herkes ekler" on public.ozellikler     for insert to anon with check (true);
create policy "herkes okur"  on public.ozellik_oylari for select to anon using (true);
create policy "herkes ekler" on public.ozellik_oylari for insert to anon with check (true);
