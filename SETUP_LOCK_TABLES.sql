-- 鍵（RLS）がかかっていない表に鍵をかける（2026-12-23。Supabase の警告「rls_disabled_in_public」）。何度実行しても同じ結果になります。
--  ・2026-11 に劇場名をそろえた時の、写しと記録の3つの表。アプリも GAS も使っていないので、だれも読めない・直せないようにする（SQL Editor からは今まで通り見られる）
--  ・中身は消さない・変えない。通知も出ません
--  ・この3つのほかに鍵の無い表があれば、勝手にかけずに結果の表に出す（アプリが使う表だと、画面が動かなくなるため）
do $$
declare t text;
begin
  foreach t in array array['theaters_backup_20261112', 'theaters_backup_20261113', 'theater_name_changes_20261113'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      execute format('revoke all on table public.%I from anon, authenticated', t);
    end if;
  end loop;
end $$;

-- 確かめ（結果の表）
select 1 as "順", '写しの表 ' || t.n as "項目", case when c.oid is null then '表が無い' when c.relrowsecurity then '鍵あり' else '⚠ 鍵なし' end as "結果"
  from unnest(array['theaters_backup_20261112', 'theaters_backup_20261113', 'theater_name_changes_20261113']) as t(n) left join pg_class c on c.oid = to_regclass('public.' || t.n)
union all select 2, 'まだ鍵の無い表', (select count(*)::text || ' 個' from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relrowsecurity)
union all select 3, '⚠ 鍵の無い表: ' || c.relname, '約 ' || greatest(c.reltuples, 0)::bigint::text || ' 行'
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relrowsecurity
union all select 4, '鍵のかかっている表', (select count(*)::text || ' 個' from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and c.relrowsecurity)
order by 1, 2;
