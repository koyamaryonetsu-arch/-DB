-- LINE の通知に「客先か菱熱か・だれが」を出すための記録（2026-12-23 小山さん）。何度実行しても同じ結果になります。今ある案件の中身は変わらず、通知も出ません。
--  ・cases.last_update_by: 最後に直した人
--      画面で直した時  … DB がログインの情報から自分で入れる（例「菱熱：小山」「客先：日比谷 支配人 ○○」）。画面から送られてきた値は使わない
--      メールの自動更新 … GAS が、今回のメールの差出人の種類を入れる（例 mail:theater・mail:ryonetsu:小山）
--  ・メールアドレスそのものは入れない
alter table public.cases add column if not exists last_update_by text not null default '';

create or replace function public.cases_last_update_by()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare em text; nm text := ''; co text; r record;
begin
  -- サーバー（GAS・Vercel）と SQL Editor は、送ってきた値のまま（AI の要約は、もとの人の名前を残す）
  if coalesce(auth.role(), '') <> 'authenticated' then return new; end if;
  -- 「登録確認」の画面からの反映は、中身がメールなので、差出人の種類（mail:…）のまま
  if public.is_privileged() and coalesce(new.last_update_source, '') = 'auto' then
    if new.last_update_by not like 'mail:%' then new.last_update_by := ''; end if;
    return new;
  end if;
  em := lower(coalesce(auth.email(), ''));
  if public.is_privileged() then
    select s.name into nm from public.staff s where lower(s.email) = em and s.email <> '' order by s.active desc limit 1;
    new.last_update_by := '菱熱：' || coalesce(nullif(btrim(nm), ''), split_part(em, '@', 1));
    return new;
  end if;
  select a.company, a.theater, a.person, a.role into r from public.customer_accounts a where a.email = em limit 1;
  co := coalesce(nullif(r.company, ''), new.company, '');
  select coalesce(nullif(c.abbr, ''), c.name) into nm from public.companies c where c.name = co;
  nm := coalesce(nm, co);
  if coalesce(r.theater, '') <> '' then
    select coalesce(nullif(to_jsonb(t) ->> 'short_name', ''), t.name) into nm from public.theaters t where t.name = r.theater limit 1;
    nm := btrim(replace(coalesce(nm, r.theater), co, ''));
    if coalesce(r.role, '') not in ('', '劇場') then nm := nm || ' ' || r.role; end if;
  else nm := nm || case when r.company is null then '' else ' ' || coalesce(nullif(r.role, ''), '本社') end; end if;
  new.last_update_by := '客先：' || nm || case when coalesce(btrim(r.person), '') <> '' then ' ' || btrim(r.person) else '' end;
  return new;
exception when others then   -- 名前を調べる所で何かあっても、案件の保存は止めない（名前なしで続ける）
  new.last_update_by := ''; return new;
end;
$$;
-- 名前の順で、客先が直せる欄を決める仕組み（cases_customer_memo_only）より後に動かす
drop trigger if exists zy_cases_last_update_by on public.cases;
create trigger zy_cases_last_update_by before insert or update on public.cases for each row execute function public.cases_last_update_by();

-- 確かめ（結果の表）
select 0 as "順", '足した列' as "項目", (select count(*)::text || ' / 1' from information_schema.columns where table_schema = 'public' and table_name = 'cases' and column_name = 'last_update_by') as "結果"
union all select 1, '仕組み', (select count(*)::text || ' / 1' from pg_trigger where tgname = 'zy_cases_last_update_by' and tgenabled <> 'D')
union all select 2, 'cases の仕組みが動いている', (select count(*) filter (where tgenabled <> 'D')::text || ' / ' || count(*)::text from pg_trigger where tgrelid = 'public.cases'::regclass and not tgisinternal)
union all select 3, 'メールアドレスが入っている担当者', (select count(*) filter (where email <> '')::text || ' / ' || count(*)::text || ' 人' from public.staff where active)
order by 1;
